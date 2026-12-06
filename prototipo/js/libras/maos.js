// Reconhecimento de sinais de Libras no próprio aparelho.
//
// Como funciona:
// 1. O MediaPipe Hand Landmarker (Google) encontra 21 pontos de cada mão em cada quadro da câmera.
//    Roda no navegador: o vídeo nunca sai do aparelho.
// 2. Cada sinal vira uma sequência de pontos normalizados (forma da mão + posição + movimento).
// 3. Um classificador por vizinho mais próximo compara essa sequência com os exemplos
//    gravados em "Meus sinais" e devolve a palavra em português, ou "não reconhecido".
//
// Limite honesto: reconhece só os sinais cadastrados (vocabulário fechado), um de cada vez.
// Não é um tradutor geral de Libras. Para isso é preciso um modelo treinado em um grande
// conjunto de dados (ver README, "Reconhecimento de Libras").

const VERSAO = '1.3.0';
const CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VERSAO}`;
const MODELO = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

export const N_QUADROS = 12;      // cada sinal é reamostrado para 12 quadros
const POR_MAO = 66;               // 63 coordenadas + posição do pulso (2) + presença (1)
export const DIM = POR_MAO * 2;

export const CONEXOES = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];

// ---------- Modelo ----------
let promessa = null;
export function carregarModelo() {
  if (!promessa) {
    promessa = (async () => {
      const { FilesetResolver, HandLandmarker } = await import(`${CDN}/vision_bundle.mjs`);
      const arquivos = await FilesetResolver.forVisionTasks(`${CDN}/wasm`);
      const opcoes = (delegate) => ({
        baseOptions: { modelAssetPath: MODELO, delegate },
        runningMode: 'VIDEO', numHands: 2,
        minHandDetectionConfidence: 0.5, minHandPresenceConfidence: 0.5, minTrackingConfidence: 0.5,
      });
      try { return await HandLandmarker.createFromOptions(arquivos, opcoes('GPU')); }
      catch (e) { return await HandLandmarker.createFromOptions(arquivos, opcoes('CPU')); }
    })().catch((e) => { promessa = null; throw e; });
  }
  return promessa;
}

// ---------- Características de um quadro ----------
// Mãos ordenadas por lado (direita, esquerda). Pontos relativos ao pulso e
// escalados pelo tamanho da palma, para não depender da distância da câmera.
export function quadro(res) {
  const maos = (res.landmarks || []).map((lm, i) => ({ lm, lado: res.handedness?.[i]?.[0]?.categoryName || 'Right' }));
  const vagas = [null, null];
  maos.forEach((m) => { const i = m.lado === 'Right' ? 0 : 1; if (!vagas[i]) vagas[i] = m; else if (!vagas[1 - i]) vagas[1 - i] = m; });
  const v = new Array(DIM).fill(0);
  vagas.forEach((m, k) => {
    if (!m) return;
    const o = k * POR_MAO, w = m.lm[0];
    const s = Math.hypot(m.lm[9].x - w.x, m.lm[9].y - w.y, m.lm[9].z - w.z) || 1;
    m.lm.forEach((p, j) => { v[o + j * 3] = (p.x - w.x) / s; v[o + j * 3 + 1] = (p.y - w.y) / s; v[o + j * 3 + 2] = (p.z - w.z) / s; });
    v[o + 63] = (w.x - 0.5) * 3; v[o + 64] = (w.y - 0.5) * 3; v[o + 65] = 1;
  });
  return v;
}
// Pontos crus de um quadro, para serviços externos (formato liva-maos-v1).
const r4 = (x) => Math.round(x * 10000) / 10000;
export const bruto = (t, res) => ({
  t: Math.round(t),
  maos: (res.landmarks || []).map((lm, i) => ({ lado: res.handedness?.[i]?.[0]?.categoryName || '', pontos: lm.map((p) => [r4(p.x), r4(p.y), r4(p.z)]) })),
});
const centro = (res) => {
  const pts = (res.landmarks || []).flat();
  if (!pts.length) return null;
  return { x: pts.reduce((a, p) => a + p.x, 0) / pts.length, y: pts.reduce((a, p) => a + p.y, 0) / pts.length };
};

export function reamostrar(quadros, n = N_QUADROS) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = (i * (quadros.length - 1)) / (n - 1), a = Math.floor(t), b = Math.min(quadros.length - 1, a + 1), f = t - a;
    out.push(quadros[a].map((x, j) => +(x * (1 - f) + quadros[b][j] * f).toFixed(3)));
  }
  return out;
}

export function distancia(a, b) {
  let soma = 0;
  for (let i = 0; i < a.length; i++) {
    let q = 0;
    for (let j = 0; j < a[i].length; j++) { const d = a[i][j] - b[i][j]; q += d * d; }
    soma += Math.sqrt(q);
  }
  return soma / a.length;
}

// ---------- Segmentação: separa um sinal do próximo ----------
// Um sinal começa quando a mão aparece (ou volta a se mexer) e termina quando a mão
// sai do quadro, quando fica parada por 0,7 s, ou depois de 4 s.
export class Segmentador {
  constructor(aoSegmento) { this.aoSegmento = aoSegmento; this.zerar(); }
  zerar() { this.ativo = false; this.quadros = []; this.brutos = []; this.ultimoComMao = 0; this.paradoDesde = null; this.esperandoMovimento = false; this.anterior = null; this.inicio = 0; }
  alimentar(t, res) {
    const c = centro(res);
    if (c) {
      const mov = this.anterior ? Math.hypot(c.x - this.anterior.x, c.y - this.anterior.y) : 1;
      this.anterior = c; this.ultimoComMao = t;
      const mexendo = mov > 0.004;
      if (this.esperandoMovimento) { if (!mexendo) return 'parado'; this.esperandoMovimento = false; }
      if (!this.ativo) { this.ativo = true; this.quadros = []; this.brutos = []; this.inicio = t; this.paradoDesde = null; }
      this.quadros.push(quadro(res));
      this.brutos.push(bruto(t - this.inicio, res));
      this.paradoDesde = mexendo ? null : this.paradoDesde ?? t;
      if ((this.quadros.length >= 8 && this.paradoDesde && t - this.paradoDesde > 700) || t - this.inicio > 4000) { this.fechar(); this.esperandoMovimento = true; }
      return 'sinalizando';
    }
    this.anterior = null;
    if (t - this.ultimoComMao > 350) { if (this.ativo) this.fechar(); this.esperandoMovimento = false; }
    return 'sem-mao';
  }
  fechar() {
    this.ativo = false;
    if (this.quadros.length >= 5) this.aoSegmento(reamostrar(this.quadros), this.brutos);
    this.quadros = []; this.brutos = [];
  }
}

// ---------- Vocabulário ("Meus sinais") ----------
const CHAVE = 'liva:sinais:v1';
export const RIGOR = { baixo: 1.5, medio: 1, alto: 0.7 };
export function lerVocabulario() {
  try { const v = JSON.parse(localStorage.getItem(CHAVE)); if (v && Array.isArray(v.sinais)) return v; } catch (e) { /* ignore */ }
  return { sinais: [], rigor: 'medio' };
}
export function salvarVocabulario(v) { localStorage.setItem(CHAVE, JSON.stringify(v)); }
export function validarVocabulario(v) {
  if (!v || !Array.isArray(v.sinais)) throw new Error('Arquivo sem lista de sinais.');
  v.sinais.forEach((s) => {
    if (typeof s.texto !== 'string' || !Array.isArray(s.exemplos)) throw new Error('Sinal inválido.');
    s.exemplos.forEach((e) => { if (e.length !== N_QUADROS || e.some((q) => q.length !== DIM)) throw new Error(`Exemplo de "${s.texto}" com formato errado.`); });
  });
  return { sinais: v.sinais.map((s) => ({ id: s.id || 's' + Math.random().toString(36).slice(2, 9), texto: s.texto.slice(0, 80), exemplos: s.exemplos })), rigor: RIGOR[v.rigor] ? v.rigor : 'medio' };
}

// ---------- Vocabulário base da LIVA (gravado pela equipe, vem com o site) ----------
// Fica em data/sinais-base.json. Na máquina da equipe, a versão em gravação fica no localStorage.
const CHAVE_BASE = 'liva:sinais-base:v1';
export const NEGATIVO = '__outro';
export const MINIMO = { sinal: 5, outros: 5 };
let baseArquivo = { sinais: [] };
export async function carregarBase() {
  try { const r = await fetch('data/sinais-base.json', { cache: 'no-cache' }); if (r.ok) baseArquivo = validarBase(await r.json()); } catch (e) { /* sem base publicada */ }
}
export function validarBase(v) {
  const ok = validarVocabulario(v);
  ok.sinais.forEach((s, i) => { const o = v.sinais[i]; s.frase = typeof o.frase === 'string' ? o.frase.slice(0, 120) : ''; s.gravacoes = Array.isArray(o.gravacoes) ? o.gravacoes.slice(0, s.exemplos.length) : []; s.validado = !!o.validado; if (o.texto === NEGATIVO) s.texto = NEGATIVO; });
  return { sinais: ok.sinais };
}
export function lerBase() {
  try { const v = JSON.parse(localStorage.getItem(CHAVE_BASE)); if (v && Array.isArray(v.sinais)) return v; } catch (e) { /* ignore */ }
  return baseArquivo;
}
export const salvarBase = (v) => localStorage.setItem(CHAVE_BASE, JSON.stringify(v));
export const apagarBaseLocal = () => localStorage.removeItem(CHAVE_BASE);
export const baseEhLocal = () => localStorage.getItem(CHAVE_BASE) !== null;
// Um sinal da base só entra no reconhecimento com exemplos suficientes do sinal e de "outros movimentos".
export function baseTreinada(b = lerBase()) {
  const neg = b.sinais.find((s) => s.texto === NEGATIVO);
  return !!neg && neg.exemplos.length >= MINIMO.outros && b.sinais.some((s) => s.texto !== NEGATIVO && s.exemplos.length >= MINIMO.sinal);
}
export function vocabularioAtivo() {
  const meus = lerVocabulario();
  const base = baseTreinada() ? lerBase().sinais.filter((s) => s.texto === NEGATIVO || s.exemplos.length >= MINIMO.sinal) : [];
  return { sinais: base.concat(meus.sinais), rigor: meus.rigor };
}
export const temSinais = (v = vocabularioAtivo()) => v.sinais.some((s) => s.texto !== NEGATIVO && s.exemplos.length);

// Limiar de cada sinal: quanto os próprios exemplos variam entre si, com um piso.
function limiarDo(sinal, mult) {
  const ex = sinal.exemplos;
  let soma = 0, n = 0;
  for (let i = 0; i < ex.length; i++) for (let j = i + 1; j < ex.length; j++) { soma += distancia(ex[i], ex[j]); n++; }
  const variacao = n ? soma / n : 0.4;
  return Math.max(0.35, variacao * 2.2) * mult;
}

export function classificar(seq, vocab = vocabularioAtivo()) {
  const mult = RIGOR[vocab.rigor] || 1;
  const notas = vocab.sinais.filter((s) => s.exemplos.length)
    .map((s) => ({ texto: s.texto, frase: s.frase || '', d: Math.min(...s.exemplos.map((e) => distancia(seq, e))), limiar: limiarDo(s, mult) }))
    .sort((a, b) => a.d - b.d);
  if (!notas.length) return { ok: false, motivo: 'sem-vocabulario', alternativas: [] };
  const [m, seg] = notas;
  const alt = notas.filter((x) => x.texto !== NEGATIVO).map((x) => x.frase || x.texto);
  // O mais parecido foi um "outro movimento" gravado pela equipe: não é um sinal conhecido.
  if (m.texto === NEGATIVO) return { ok: false, texto: '', d: +m.d.toFixed(3), confianca: 0, alternativas: [], motivo: 'outro' };
  const ok = m.d < m.limiar && (!seg || m.d < seg.d * 0.85);
  const conf = Math.max(0, Math.min(1, 1 - m.d / (m.limiar * 1.4)));
  const texto = m.frase || m.texto;
  return { ok, texto, sinal: m.texto, d: +m.d.toFixed(3), limiar: +m.limiar.toFixed(3), confianca: conf, alternativas: alt.filter((t) => t !== texto || !ok).slice(0, 3), motivo: ok ? '' : 'incerto' };
}

// Avaliação honesta: cada exemplo é testado contra todos os outros (deixa-um-de-fora).
// Com 2 ou mais pessoas, também testa cada pessoa contra exemplos só das outras.
export function avaliarBase(b = lerBase()) {
  const itens = [];
  b.sinais.forEach((s) => s.exemplos.forEach((e, i) => itens.push({ s, i, e, autor: s.gravacoes?.[i]?.autor || '?' })));
  const testar = (fora) => {
    let acertos = 0, n = 0;
    itens.forEach((it) => {
      if (!fora(it, it)) return;
      const vocab = { rigor: 'medio', sinais: b.sinais.map((s) => ({ texto: s.texto, frase: s.frase, exemplos: s.exemplos.filter((e, j) => { const o = itens.find((x) => x.s === s && x.i === j); return !fora(it, o); }) })) };
      const r = classificar(it.e, vocab);
      const certo = it.s.texto === NEGATIVO ? !r.ok : r.ok && r.sinal === it.s.texto;
      n++; if (certo) acertos++;
    });
    return { acertos, n };
  };
  const autores = [...new Set(itens.map((x) => x.autor))];
  return {
    exemplo: testar((alvo, o) => o === alvo),
    pessoas: autores.length >= 2 ? testar((alvo, o) => o.autor === alvo.autor) : null,
    autores,
  };
}
