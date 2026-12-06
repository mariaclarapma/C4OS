// Estado do caso, guardado só neste navegador (localStorage).
// Nota: na versão final, os requisitos pedem IndexedDB cifrado (AES-GCM). Aqui é texto simples.

const CHAVE = 'liva:caso:v2';

function novo() {
  return {
    chat: { fase: 'inicio', modo: 'texto', mensagens: [], q: 0 },
    ans: {}, pulos: {}, arquivos: [], extra: [],
    relatorio: null,
    voz: { completo: null, resumo: null },
    presencial: { historico: [] },
    local: null,
    protocolo: 'LIVA-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
    criado: '',
  };
}

function carregar() {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE));
    if (s && s.chat) return Object.assign(novo(), s);
  } catch (e) { /* estado corrompido: recomeça */ }
  return novo();
}

const ouvintes = new Set();
export const store = {
  s: carregar(),
  get() { return this.s; },
  set(fn) {
    const patch = typeof fn === 'function' ? fn(this.s) : fn;
    this.s = Object.assign({}, this.s, patch);
    try { localStorage.setItem(CHAVE, JSON.stringify(this.s)); } catch (e) { /* cheio ou bloqueado */ }
    ouvintes.forEach((f) => f(this.s));
  },
  ouvir(f) { ouvintes.add(f); return () => ouvintes.delete(f); },
  apagarTudo() {
    this.s = novo();
    try {
      localStorage.removeItem(CHAVE);
      ['@vlibras-consent', '@vlibras-theme', '@vlibras-widget', '@vlibras/player'].forEach((k) => localStorage.removeItem(k));
      sessionStorage.clear();
    } catch (e) { /* ignore */ }
    ouvintes.forEach((f) => f(this.s));
  },
};
