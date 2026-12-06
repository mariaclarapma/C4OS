// Escolhe quem reconhece os sinais: os "Meus sinais" no aparelho, ou um serviço externo
// (por exemplo, o Sinaliza AI quando liberar API, ou um servidor próprio).
//
// Contrato com o serviço externo (formato "liva-maos-v1"), descrito também no README:
//   POST <url>   Content-Type: application/json   [Authorization: Bearer <chave>]
//   { formato: 'liva-maos-v1', idioma: 'pt-BR', duracao_ms,
//     quadros: [ { t, maos: [ { lado: 'Left'|'Right', pontos: [[x,y,z] × 21] } ] } ] }
//   resposta: { texto: string, confianca?: 0..1, alternativas?: string[] }   (texto vazio = não reconheceu)
// Só os pontos das mãos saem do aparelho. O vídeo nunca é enviado.
import { classificar, temSinais } from './maos.js';

const CHAVE = 'liva:reconhecedor:v1';
const PADRAO = { tipo: 'local', nome: '', url: '', chave: '', consentido: false };

export function lerConfig() {
  try { return Object.assign({}, PADRAO, JSON.parse(localStorage.getItem(CHAVE))); } catch (e) { return Object.assign({}, PADRAO); }
}
export function salvarConfig(c) { localStorage.setItem(CHAVE, JSON.stringify(Object.assign({}, PADRAO, c))); }
export const usaServico = (c = lerConfig()) => c.tipo === 'servico' && /^https:\/\/|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(c.url);
export const nomeServico = (c = lerConfig()) => c.nome || (c.url ? new URL(c.url).host : 'serviço externo');

export async function chamarServico(brutos, c = lerConfig(), tempo = 8000) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), tempo);
  try {
    const r = await fetch(c.url, {
      method: 'POST', signal: ctl.signal, referrerPolicy: 'no-referrer',
      headers: Object.assign({ 'Content-Type': 'application/json' }, c.chave ? { Authorization: 'Bearer ' + c.chave } : {}),
      body: JSON.stringify({ formato: 'liva-maos-v1', idioma: 'pt-BR', duracao_ms: brutos.length ? brutos[brutos.length - 1].t : 0, quadros: brutos }),
    });
    if (!r.ok) throw new Error(`o serviço respondeu ${r.status}`);
    const j = await r.json();
    if (typeof j.texto !== 'string') throw new Error('resposta sem o campo "texto"');
    const texto = j.texto.trim().slice(0, 200);
    const conf = typeof j.confianca === 'number' ? Math.max(0, Math.min(1, j.confianca)) : null;
    const alternativas = Array.isArray(j.alternativas) ? j.alternativas.filter((a) => typeof a === 'string').slice(0, 3) : [];
    return { ok: !!texto, texto, confianca: conf, alternativas, fonte: nomeServico(c), motivo: texto ? '' : 'incerto' };
  } catch (e) {
    throw new Error(e.name === 'AbortError' ? 'o serviço demorou demais para responder' : e instanceof TypeError ? 'sem conexão com o serviço' : e.message || 'falha de conexão');
  } finally { clearTimeout(timer); }
}

// seq: sequência normalizada (classificador local); brutos: pontos das mãos por quadro (serviço).
export async function reconhecer(seq, brutos) {
  const c = lerConfig();
  if (!usaServico(c)) return Object.assign(classificar(seq), { fonte: 'Meus sinais' });
  try { return await chamarServico(brutos, c); }
  catch (e) {
    // Se o serviço falhar, tenta os sinais cadastrados no aparelho, e diz isso.
    if (temSinais()) return Object.assign(classificar(seq), { fonte: 'Meus sinais', aviso: `${nomeServico(c)} indisponível (${e.message}). Usei os sinais deste aparelho.` });
    return { ok: false, texto: '', alternativas: [], motivo: 'erro', erroServico: `${nomeServico(c)} indisponível: ${e.message}.` };
  }
}
