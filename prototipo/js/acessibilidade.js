// Barra de acessibilidade fixa na lateral, presente em todas as telas.
// Tamanho da letra, alto contraste, Libras (VLibras), leitura em voz alta e atalhos de teclado.
// As preferências ficam só neste aparelho (localStorage).
import { icone, dialogo, toast } from './util.js';
import { Leitor, vozDisponivel } from './fala.js';

const CHAVE = 'liva:acessibilidade:v1';
const ZOOMS = [0.9, 1, 1.15, 1.3, 1.5];
const ROTAS = ['#/', '#/chat', '#/relatorio', '#/conversa', '#/ajuda-perto', '#/sinais'];
const NOMES = ['Início', 'Conversar', 'Meu relatório', 'Estou conversando com alguém', 'Ajuda perto de você', 'Meus sinais'];

const svg = (d) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONES = {
  contraste: svg('<circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18z" fill="currentColor"/>'),
  teclado: svg('<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>'),
  acess: svg('<circle cx="12" cy="4.5" r="2"/><path d="M4 8.5l8 1.5 8-1.5M12 10v5m0 0l-3.5 6M12 15l3.5 6"/>'),
  recolher: svg('<path d="M15 6l-6 6 6 6"/>'),
};

function ler() {
  try { return Object.assign({ zoom: 1, contraste: false, lerAoTocar: false, aberta: true }, JSON.parse(localStorage.getItem(CHAVE))); }
  catch (e) { return { zoom: 1, contraste: false, lerAoTocar: false, aberta: true }; }
}

export function iniciarAcessibilidade({ ativarVLibras, vlibrasAtivo }) {
  const pref = ler();
  if (matchMedia('(max-width:640px)').matches && localStorage.getItem(CHAVE) === null) pref.aberta = false;
  let librasVisivel = true;
  const leitor = new Leitor({ aoMudar: () => pintar() });
  const salvar = () => localStorage.setItem(CHAVE, JSON.stringify(pref));

  const barra = document.createElement('aside');
  barra.className = 'a11y nao-imprimir';
  barra.setAttribute('aria-label', 'Acessibilidade');
  document.body.appendChild(barra);

  function aplicar() {
    const raiz = document.documentElement;
    raiz.style.setProperty('--zoom', pref.zoom);
    raiz.classList.toggle('alto-contraste', pref.contraste);
    raiz.classList.toggle('ler-ao-tocar', pref.lerAoTocar);
    document.body.classList.toggle('com-a11y', pref.aberta);
  }

  function pintar() {
    const falando = leitor.estado === 'falando' || leitor.estado === 'pausado';
    const libras = vlibrasAtivo();
    const b = (acao, ic, rot, extra = '') => `<button type="button" class="a11y-btn" data-a11y="${acao}" ${extra}>${ic}<span>${rot}</span></button>`;
    barra.innerHTML = pref.aberta
      ? `<div class="a11y-lista">
          ${b('mais', icone('mais', { size: 20, width: 2.4 }), 'A+', `aria-label="Aumentar letra" title="Aumentar letra (Alt + =)" ${pref.zoom >= ZOOMS[ZOOMS.length - 1] ? 'disabled' : ''}`)}
          ${b('menos', icone('menos', { size: 20, width: 2.4 }), 'A−', `aria-label="Diminuir letra" title="Diminuir letra (Alt + −)" ${pref.zoom <= ZOOMS[0] ? 'disabled' : ''}`)}
          ${b('contraste', ICONES.contraste, 'Contraste', `aria-pressed="${pref.contraste}" title="Alto contraste (Alt + C)"`)}
          ${b('libras', icone('mao', { size: 20 }), 'Libras', `aria-pressed="${libras && librasVisivel}" title="Tradução para Libras com VLibras (Alt + L)"`)}
          ${vozDisponivel() ? b('ler', icone('alto', { size: 20 }), 'Ouvir', `aria-pressed="${pref.lerAoTocar}" title="Ler em voz alta o texto que você tocar (Alt + V)"`) : ''}
          ${falando ? b('parar', icone('parar', { size: 20 }), 'Parar', 'aria-label="Parar leitura" title="Parar leitura"') : ''}
          ${b('atalhos', ICONES.teclado, 'Atalhos', 'title="Atalhos de teclado (Alt + K)"')}
          ${b('recolher', ICONES.recolher, 'Ocultar', 'aria-label="Ocultar barra de acessibilidade" aria-expanded="true"')}
        </div>`
      : `<button type="button" class="a11y-abrir" data-a11y="abrir" aria-expanded="false" aria-label="Abrir barra de acessibilidade" title="Acessibilidade">${ICONES.acess}</button>`;
  }

  function zoom(passo) {
    let i = ZOOMS.indexOf(pref.zoom); if (i < 0) i = 1;
    const novo = passo === 0 ? 1 : ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, i + passo))];
    if (novo === pref.zoom) return;
    pref.zoom = novo; salvar(); aplicar(); pintar();
    toast(`Tamanho da letra: ${Math.round(novo * 100)}%`);
    window.dispatchEvent(new Event('resize'));
  }
  function contraste() { pref.contraste = !pref.contraste; salvar(); aplicar(); pintar(); toast(pref.contraste ? 'Alto contraste ligado' : 'Alto contraste desligado'); }
  function elementosVLibras() { return [...document.querySelectorAll('[vw]'), ...[...document.body.children].filter((e) => e.shadowRoot && !e.classList.contains('a11y'))]; }
  async function libras() {
    if (!vlibrasAtivo()) { librasVisivel = true; await ativarVLibras(); pintar(); return; }
    librasVisivel = !librasVisivel;
    elementosVLibras().forEach((e) => { e.style.display = librasVisivel ? '' : 'none'; });
    toast(librasVisivel ? 'VLibras visível' : 'VLibras oculto');
    pintar();
  }
  function lerAoTocar() {
    pref.lerAoTocar = !pref.lerAoTocar; salvar(); aplicar(); pintar();
    if (!pref.lerAoTocar) { leitor.parar(); toast('Leitura ao tocar desligada'); return; }
    const sel = String(window.getSelection() || '').trim();
    if (sel) leitor.falar(sel);
    else toast('Toque em um texto para ouvir. Toque em “Ouvir” de novo para desligar.');
  }
  function atalhos() {
    const linha = (k, t) => `<li style="display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-bottom:1px solid var(--cinza-2)"><span>${t}</span><kbd style="font-weight:800;white-space:nowrap">${k}</kbd></li>`;
    void dialogo({
      titulo: 'Atalhos de teclado',
      html: `<ul style="list-style:none;margin:0;padding:0;font-size:15px">
        ${NOMES.map((n, i) => linha(`Alt + ${i + 1}`, `Ir para ${n}`)).join('')}
        ${linha('Alt + =', 'Aumentar letra')}${linha('Alt + −', 'Diminuir letra')}${linha('Alt + 0', 'Letra normal')}
        ${linha('Alt + C', 'Alto contraste')}${linha('Alt + L', 'Libras (VLibras)')}${linha('Alt + V', 'Ler ao tocar')}
        ${linha('Alt + K', 'Ver estes atalhos')}${linha('Esc duas vezes', 'Saída rápida')}
      </ul><p class="via" style="margin:12px 0 0">No Mac, Alt é a tecla Option (⌥).</p>`,
      botoes: [{ valor: true, texto: 'Fechar', classe: 'btn-roxo' }],
    });
  }

  barra.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a11y]'); if (!b) return;
    e.stopPropagation();
    const a = b.dataset.a11y;
    if (a === 'mais') zoom(1);
    if (a === 'menos') zoom(-1);
    if (a === 'contraste') contraste();
    if (a === 'libras') libras().catch((e) => console.error(e));
    if (a === 'ler') lerAoTocar();
    if (a === 'parar') leitor.parar();
    if (a === 'atalhos') atalhos();
    if (a === 'recolher' || a === 'abrir') {
      pref.aberta = a === 'abrir'; salvar(); aplicar(); pintar();
      barra.querySelector(pref.aberta ? '[data-a11y="recolher"]' : '[data-a11y="abrir"]').focus();
    }
  });

  // Ler ao tocar: lê o texto do bloco tocado (ou o texto selecionado), sem impedir o clique.
  const BLOCOS = 'p, li, h1, h2, h3, h4, label, .bolha, .msg-user p, td, th, summary, button, a, .texto-tg span, dd, dt';
  document.addEventListener('click', (e) => {
    if (!pref.lerAoTocar || barra.contains(e.target)) return;
    const sel = String(window.getSelection() || '').trim();
    if (sel.length > 1) { leitor.falar(sel); return; }
    const alvo = e.target.closest(BLOCOS);
    if (!alvo || alvo.closest('textarea, input, select, video, canvas, .leaflet-container')) return;
    const texto = (alvo.getAttribute('aria-label') || alvo.innerText || '').trim();
    if (!texto) return;
    document.querySelectorAll('.lendo-agora').forEach((x) => x.classList.remove('lendo-agora'));
    alvo.classList.add('lendo-agora');
    setTimeout(() => alvo.classList.remove('lendo-agora'), 1500);
    leitor.falar(texto);
  }, true);

  document.addEventListener('keydown', (e) => {
    if (!e.altKey || e.ctrlKey || e.metaKey) return;
    const c = e.code;
    const n = /^Digit([1-6])$/.exec(c);
    let feito = true;
    if (n) location.hash = ROTAS[+n[1] - 1];
    else if (c === 'Equal' || c === 'NumpadAdd') zoom(1);
    else if (c === 'Minus' || c === 'NumpadSubtract') zoom(-1);
    else if (c === 'Digit0' || c === 'Numpad0') zoom(0);
    else if (c === 'KeyC') contraste();
    else if (c === 'KeyL') libras().catch((e) => console.error(e));
    else if (c === 'KeyV' && vozDisponivel()) lerAoTocar();
    else if (c === 'KeyK') atalhos();
    else feito = false;
    if (feito) e.preventDefault();
  });

  // Altura do cabeçalho em CSS, para o chat ocupar exatamente o espaço que sobra.
  const topo = document.getElementById('topo');
  const medir = () => document.documentElement.style.setProperty('--topo-h', Math.ceil(topo.getBoundingClientRect().height) + 'px');
  if (topo && 'ResizeObserver' in window) new ResizeObserver(medir).observe(topo);
  window.addEventListener('resize', medir);

  aplicar(); pintar();
  return { repintar: pintar };
}
