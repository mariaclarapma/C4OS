// Voz real do navegador: leitura em voz alta (speechSynthesis) e fala para texto (SpeechRecognition).
import { dialogo, esc } from './util.js';

// ---------- Leitura em voz alta ----------
export const vozDisponivel = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

export function vozesPt() {
  if (!vozDisponivel()) return [];
  return speechSynthesis.getVoices()
    .filter((v) => /^pt/i.test(v.lang))
    .sort((a, b) => (b.localService - a.localService) || ((b.lang === 'pt-BR') - (a.lang === 'pt-BR')));
}

export function quandoVozesCarregarem(fn) {
  if (!vozDisponivel()) return;
  fn();
  speechSynthesis.addEventListener('voiceschanged', fn);
  return () => speechSynthesis.removeEventListener('voiceschanged', fn);
}

export const frases = (texto) =>
  String(texto || '').split(/\n+/).flatMap((l) => l.match(/[^.!?]+[.!?]*/g) || []).map((f) => f.trim()).filter(Boolean);

// Leitor com pausa/continuar confiável: fala frase por frase e, ao pausar,
// cancela e lembra a frase atual (o pause() nativo falha no Chrome em textos longos).
export class Leitor {
  constructor({ aoMudar } = {}) {
    this.aoMudar = aoMudar || (() => {});
    this.lista = []; this.i = 0; this.estado = 'parado'; this.vozURI = ''; this.vel = 1; this.gen = 0;
  }
  falar(texto) {
    if (!vozDisponivel()) return false;
    this.parar();
    this.lista = frases(texto); this.i = 0;
    if (!this.lista.length) return false;
    this._tocar();
    return true;
  }
  _tocar() {
    const g = ++this.gen;
    speechSynthesis.cancel();
    if (this.i >= this.lista.length) { this.estado = 'fim'; this.aoMudar(this); return; }
    const u = new SpeechSynthesisUtterance(this.lista[this.i]);
    u.lang = 'pt-BR'; u.rate = this.vel;
    const v = vozesPt().find((x) => x.voiceURI === this.vozURI) || vozesPt()[0];
    if (v) u.voice = v;
    u.onend = () => { if (g !== this.gen || this.estado !== 'falando') return; this.i++; this._tocar(); };
    u.onerror = (e) => { if (g !== this.gen) return; if (e.error === 'interrupted' || e.error === 'canceled') return; this.estado = 'erro'; this.erro = e.error; this.aoMudar(this); };
    this.estado = 'falando'; this.aoMudar(this);
    speechSynthesis.speak(u);
  }
  pausar() { if (this.estado !== 'falando') return; this.estado = 'pausado'; this.gen++; speechSynthesis.cancel(); this.aoMudar(this); }
  continuar() { if (this.estado !== 'pausado') return; this._tocar(); }
  repetir() { if (!this.lista.length) return; this.i = 0; this._tocar(); }
  parar() { this.gen++; if (vozDisponivel()) speechSynthesis.cancel(); this.estado = 'parado'; this.i = 0; this.aoMudar(this); }
  get fraseAtual() { return this.estado === 'falando' || this.estado === 'pausado' ? this.i : -1; }
}

export function vozEhLocal(uri) {
  const v = vozesPt().find((x) => x.voiceURI === uri) || vozesPt()[0];
  return v ? v.localService : null;
}

// ---------- Fala para texto ----------
const SR = () => window.SpeechRecognition || window.webkitSpeechRecognition;
export const reconhecimentoDisponivel = () => !!SR();

async function podeLocal() {
  const C = SR();
  try {
    if (C && typeof C.available === 'function') {
      const r = await C.available({ langs: ['pt-BR'], processLocally: true });
      return r === 'available';
    }
  } catch (e) { /* sem suporte */ }
  return false;
}

async function consentimentoNuvem() {
  if (sessionStorage.getItem('liva:voz-nuvem') === 'sim') return true;
  const ok = await dialogo({
    titulo: 'Antes de usar o microfone',
    cor: 'var(--magenta-texto)',
    html: `<p style="margin:0">Neste navegador, o reconhecimento de fala <strong>envia o áudio para um servidor do fornecedor do navegador</strong> (no Chrome, o Google). A LIVA não controla o que acontece com esse áudio.</p>
      <p style="margin:12px 0 0">Use para a fala de quem está atendendo você. Evite falar nomes, endereços ou detalhes íntimos pelo microfone. Se preferir, a pessoa pode digitar.</p>`,
    botoes: [{ valor: true, texto: 'Entendi, usar o microfone', classe: 'btn-roxo' }, { valor: false, texto: 'Prefiro digitar', classe: 'btn-contorno' }],
  });
  if (ok) sessionStorage.setItem('liva:voz-nuvem', 'sim');
  return !!ok;
}

// Cria uma sessão de escuta. Retorna { parar } ou null se não foi possível.
export async function ouvir({ aoParcial, aoFinal, aoFim, aoErro }) {
  const C = SR();
  if (!C) { aoErro && aoErro('indisponivel'); return null; }
  const local = await podeLocal();
  if (!local && !(await consentimentoNuvem())) { aoErro && aoErro('recusado'); return null; }
  const r = new C();
  r.lang = 'pt-BR'; r.interimResults = true; r.continuous = true;
  if (local) { try { r.processLocally = true; } catch (e) { /* ignore */ } }
  let final = '';
  r.onresult = (ev) => {
    let parcial = '';
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      const t = ev.results[i][0].transcript;
      if (ev.results[i].isFinal) final += (final ? ' ' : '') + t.trim(); else parcial += t;
    }
    aoParcial && aoParcial(final, parcial);
  };
  r.onerror = (ev) => aoErro && aoErro(ev.error);
  r.onend = () => aoFim && aoFim(final);
  try { r.start(); } catch (e) { aoErro && aoErro('falha'); return null; }
  return { parar: () => { try { r.stop(); } catch (e) { /* ignore */ } }, local };
}

export const mensagemErroVoz = (c) => ({
  indisponivel: 'Este navegador não reconhece fala. Use o Chrome ou o Edge, ou digite.',
  recusado: 'Tudo bem. A pessoa pode digitar a resposta.',
  'not-allowed': 'O microfone foi bloqueado. Libere o acesso no cadeado da barra de endereço.',
  'no-speech': 'Não ouvi nada. Tente de novo, perto do microfone.',
  network: 'Sem conexão com o serviço de reconhecimento de fala. A pessoa pode digitar.',
  'audio-capture': 'Nenhum microfone encontrado.',
  'language-not-supported': 'O português não está disponível no reconhecimento deste navegador.',
}[c] || 'Não foi possível usar o microfone agora. A pessoa pode digitar.');

export const avisoVozRemota = (uri) => vozEhLocal(uri) === false
  ? `<p class="aviso aviso-rosa" style="margin:0">${esc('Esta voz funciona pela internet: o texto lido é enviado ao serviço de voz do navegador. Se houver uma voz marcada como “no aparelho”, prefira ela.')}</p>`
  : '';
