// LIVA — roteador, cabeçalho e recursos globais (saída rápida, ajuda, VLibras, tela grande).
import { esc, icone, flor, dialogo, toast, $ } from './util.js';
import { Leitor, vozDisponivel, frases } from './fala.js';
import * as inicio from './views/inicio.js';
import * as chat from './views/chat.js';
import * as relatorio from './views/relatorio.js';
import * as conversa from './views/conversa.js';
import * as mapa from './views/mapa.js';
import * as preparar from './views/preparar.js';
import * as sinais from './views/sinais.js';
import { iniciarAcessibilidade } from './acessibilidade.js';
import { carregarBase } from './libras/maos.js';
import * as equipeSinais from './views/equipe-sinais.js';

const ROTAS = { '': inicio, chat, relatorio, conversa, 'ajuda-perto': mapa, preparar, sinais, 'equipe-sinais': equipeSinais };
const NAV = [
  ['chat', 'Conversar'],
  ['relatorio', 'Meu relatório'],
  ['conversa', 'Estou conversando com alguém'],
  ['ajuda-perto', 'Ajuda perto de você'],
  ['sinais', 'Meus sinais'],
];

// ---------- Saída rápida ----------
export function saidaRapida() {
  try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  location.replace('https://www.google.com/search?q=previs%C3%A3o+do+tempo');
}
let ultimoEsc = 0;
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || document.querySelector('.modal-fundo, .tela-grande')) return;
  const agora = Date.now();
  if (agora - ultimoEsc < 800) saidaRapida();
  ultimoEsc = agora;
});

// ---------- Ajuda agora ----------
export function ajudaAgora() {
  return dialogo({
    titulo: 'Ajuda agora',
    cor: 'var(--magenta-texto)',
    html: `<p style="margin:0 0 12px">Canais que atendem por texto, sem precisar ligar.</p>
    <ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px">
      <li style="padding:14px 16px;border-radius:18px;background:var(--laranja);color:var(--roxo)"><strong style="font-size:18px">Ligue 180 · WhatsApp (61) 9610-0180</strong><br><span style="font-size:14px">Central de Atendimento à Mulher, 24 horas.</span></li>
      <li style="padding:14px 16px;border-radius:18px;background:var(--cinza)"><strong style="font-size:18px">190 · Polícia Militar</strong><br><span style="font-size:14px">Perigo imediato. Se não puder ligar, mostre esta tela a alguém por perto.</span></li>
      <li style="padding:14px 16px;border-radius:18px;background:var(--cinza)"><strong style="font-size:18px">SaferNet Brasil</strong><br><span style="font-size:14px">Orientação online sobre crimes na internet: <a href="https://new.safernet.org.br/helpline" target="_blank" rel="noopener">safernet.org.br</a></span></li>
      <li style="padding:14px 16px;border-radius:18px;background:var(--cinza)"><strong style="font-size:18px">CVV · 188 ou chat em cvv.org.br</strong><br><span style="font-size:14px">Se estiver muito difícil, há alguém para ouvir você.</span></li>
    </ul>`,
    botoes: [{ valor: true, texto: 'Fechar', classe: 'btn-roxo' }],
  });
}

// ---------- VLibras (serviço do governo federal, carregado só com consentimento) ----------
let vlibrasPromessa = null;
export function vlibrasAtivo() { return !!window.__livaVLibras; }
export async function ativarVLibras({ silencioso = false } = {}) {
  if (vlibrasAtivo()) return true;
  if (!navigator.onLine) { toast('O VLibras precisa de internet. Sem conexão, use o texto.'); return false; }
  if (sessionStorage.getItem('liva:vlibras') !== 'sim') {
    const ok = await dialogo({
      titulo: 'Ativar o tradutor de Libras (VLibras)',
      html: `<p style="margin:0">O VLibras é o tradutor oficial do governo federal, com um avatar que sinaliza em Libras.</p>
      <p style="margin:12px 0 0"><strong>O texto que você pedir para traduzir é enviado aos servidores do VLibras</strong>, e o serviço também usa uma ferramenta de estatísticas. A tradução automática pode errar ou falhar, principalmente com termos jurídicos.</p>
      <p style="margin:12px 0 0">Depois de ativar, as mensagens de quem atende aparecem em Libras automaticamente. Você também pode abrir o VLibras pelo botão azul, na lateral da tela, e tocar em qualquer texto.</p>`,
      botoes: [{ valor: true, texto: 'Ativar VLibras', classe: 'btn-roxo' }, { valor: false, texto: 'Agora não', classe: 'btn-contorno' }],
    });
    if (!ok) return false;
    sessionStorage.setItem('liva:vlibras', 'sim');
  }
  if (!vlibrasPromessa) {
    vlibrasPromessa = new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
      s.async = true;
      s.onload = () => {
        try { if (window.VLibras && !document.querySelector('[vw]')) new window.VLibras.Widget('https://vlibras.gov.br/app'); } catch (e) { /* o loader novo se inicia sozinho */ }
        window.__livaVLibras = true; resolve(true);
      };
      s.onerror = () => { vlibrasPromessa = null; resolve(false); };
      document.body.appendChild(s);
    });
  }
  const ok = await vlibrasPromessa;
  if (!ok || !silencioso) toast(ok ? 'VLibras ativo. Toque no botão azul do VLibras e depois no texto.' : 'Não foi possível carregar o VLibras agora. O texto continua disponível.');
  pintarCabecalho(); a11y && a11y.repintar();
  return ok;
}

// Com o VLibras aberto, ele captura todo toque na página para traduzir o texto tocado, e os
// botões deixam de funcionar no primeiro toque. Marcamos os toques em controles com a mesma
// marca que o VLibras usa para os próprios cliques (ele ignora esses): botões e campos funcionam
// normalmente, e tocar num texto continua traduzindo. Se o VLibras mudar essa marca, os botões
// voltam ao comportamento padrão dele (traduz e pede um segundo toque).
const CONTROLES = 'button, a[href], input, textarea, select, label, summary, [role="button"], .a11y, .leaflet-container, .tela-grande .barra-tg';
window.addEventListener('click', (e) => {
  if (!window.__livaVLibras || !(e.target instanceof Element) || !e.target.closest(CONTROLES)) return;
  try { Object.defineProperty(e, '__vlibrasSyntheticClick', { value: true }); } catch (err) { /* ignore */ }
}, true);

// Traduz um texto para Libras automaticamente: abre o VLibras e manda o texto para o avatar.
// O texto vai para os servidores do VLibras (traducao2.vlibras.gov.br), com consentimento.
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
export async function traduzirLibras(texto) {
  texto = String(texto || '').trim();
  if (!texto) return false;
  if (!(await ativarVLibras({ silencioso: true }))) return false;
  try { window.VLibrasWidget && window.VLibrasWidget.open(); } catch (e) { /* loader antigo */ }
  const t0 = Date.now();
  while (!(window.plugin && window.plugin.translate) && Date.now() - t0 < 45000) await espera(300);
  if (!(window.plugin && window.plugin.translate)) { toast('O VLibras não respondeu agora. A mensagem continua escrita na tela.'); return false; }
  while (window.plugin.player && window.plugin.player.isLoaded === false && Date.now() - t0 < 60000) await espera(300);
  try { await window.plugin.translate(texto.slice(0, 1000)); return true; }
  catch (e) { toast('O VLibras não conseguiu traduzir agora. A mensagem continua escrita na tela.'); return false; }
}

// ---------- Tela grande (mostrar ao atendente) ----------
export function telaGrande({ texto, titulo = 'Mostrar para a outra pessoa', falar = true, virar = false, libras = false }) {
  const anterior = document.activeElement;
  let tam = Math.max(28, Math.min(64, Math.round(2400 / Math.max(40, texto.length)) + 22));
  const el = document.createElement('div');
  el.className = 'tela-grande' + (virar ? ' virada' : '');
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', titulo);
  const lista = frases(texto);
  el.innerHTML = `<div class="barra-tg">
    <strong style="font-size:15px">${esc(titulo)}</strong>
    <div class="controles">
      <button type="button" class="btn btn-sm btn-contorno-claro" data-a="menos" aria-label="Diminuir letra">${icone('menos', { size: 16 })} A</button>
      <button type="button" class="btn btn-sm btn-contorno-claro" data-a="mais" aria-label="Aumentar letra">${icone('mais', { size: 16 })} A</button>
      <button type="button" class="btn btn-sm btn-contorno-claro" data-a="contraste" aria-pressed="false">Alto contraste</button>
      <button type="button" class="btn btn-sm btn-contorno-claro" data-a="virar" aria-pressed="${virar}">${icone('girar', { size: 16 })} Virar para quem está na frente</button>
      ${falar && vozDisponivel() ? `<button type="button" class="btn btn-sm btn-laranja" data-a="ouvir">${icone('alto', { size: 16 })} <span>Ler em voz alta</span></button>
      <button type="button" class="btn btn-sm btn-contorno-claro" data-a="pausar" hidden>${icone('pausa', { size: 16 })} Pausar</button>` : ''}
      ${libras ? `<button type="button" class="btn btn-sm btn-contorno-claro" data-a="libras">${icone('mao', { size: 16 })} Ver em Libras</button>` : ''}
      <button type="button" class="btn btn-sm btn-laranja" data-a="fechar">${icone('fechar', { size: 16 })} Fechar</button>
    </div></div>
    <div class="texto-tg" style="font-size:${tam}px">${lista.map((f, i) => `<span data-f="${i}">${esc(f)}</span>`).join(' ')}</div>`;
  const txt = el.querySelector('.texto-tg');
  const leitor = new Leitor({
    aoMudar: (l) => {
      el.querySelectorAll('[data-f]').forEach((s) => s.classList.toggle('frase-atual', +s.dataset.f === l.fraseAtual));
      const b = el.querySelector('[data-a="ouvir"] span'), p = el.querySelector('[data-a="pausar"]');
      if (b) b.textContent = l.estado === 'pausado' ? 'Continuar' : l.estado === 'falando' ? 'Repetir' : 'Ler em voz alta';
      if (p) p.hidden = l.estado !== 'falando';
    },
  });
  const fechar = () => { leitor.parar(); el.remove(); document.removeEventListener('keydown', tecla, true); anterior && anterior.focus && anterior.focus(); };
  const tecla = (e) => { if (e.key === 'Escape') { e.stopPropagation(); fechar(); } };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'fechar') fechar();
    if (a === 'mais') { tam = Math.min(140, tam + 8); txt.style.fontSize = tam + 'px'; }
    if (a === 'menos') { tam = Math.max(20, tam - 8); txt.style.fontSize = tam + 'px'; }
    if (a === 'contraste') { const on = el.classList.toggle('contraste'); b.setAttribute('aria-pressed', on); }
    if (a === 'virar') { const on = el.classList.toggle('virada'); b.setAttribute('aria-pressed', on); }
    if (a === 'ouvir') { if (leitor.estado === 'pausado') leitor.continuar(); else if (leitor.estado === 'falando') leitor.repetir(); else leitor.falar(texto); }
    if (a === 'pausar') leitor.pausar();
    if (a === 'libras') traduzirLibras(texto).catch((e) => console.error(e));
  });
  document.addEventListener('keydown', tecla, true);
  document.body.appendChild(el);
  el.querySelector('[data-a="fechar"]').focus();
  return { leitor, fechar, el };
}

// ---------- Cabeçalho ----------
let rotaAtual = '';
function pintarCabecalho() {
  const h = $('#topo');
  h.innerHTML = `<div class="topo-in">
    <a href="#/" class="logo" aria-label="LIVA, página inicial">${flor(38)}<span>LIVA</span></a>
    <nav class="nav" aria-label="Principal">${NAV.map(([r, t]) => `<a href="#/${r}" ${rotaAtual === r ? 'aria-current="page"' : ''}>${esc(t)}</a>`).join('')}</nav>
    <div class="topo-acoes">
      <button type="button" class="btn btn-contorno" data-g="libras" aria-pressed="${vlibrasAtivo()}">${icone('mao', { size: 18 })} Libras</button>
      <button type="button" class="btn btn-magenta" data-g="ajuda">Ajuda agora</button>
      <button type="button" class="btn btn-preto" data-g="sair">${icone('sair', { size: 16, width: 2.4 })} Saída rápida</button>
    </div></div>`;
}
document.addEventListener('click', (e) => {
  const g = e.target.closest('[data-g]'); if (!g) return;
  if (g.dataset.g === 'sair') saidaRapida();
  if (g.dataset.g === 'ajuda') ajudaAgora();
  if (g.dataset.g === 'libras') ativarVLibras().catch((e) => console.error(e));
});

// ---------- Roteador ----------
let desmontar = null;
function rotear() {
  const [caminho, query] = location.hash.replace(/^#\/?/, '').split('?');
  const nome = caminho.split('/')[0];
  const view = ROTAS[nome];
  if (!view) { location.replace('#/'); return; }
  try { desmontar && desmontar(); } catch (e) { console.error(e); }
  try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  rotaAtual = nome;
  pintarCabecalho();
  // Cada tela recebe um contêiner novo: os eventos da tela anterior somem com ele.
  const main = $('#app');
  const host = document.createElement('div');
  main.replaceChildren(host);
  desmontar = view.montar(host, new URLSearchParams(query || '')) || null;
  const titulo = { '': 'Página inicial', chat: 'Chat de acolhimento', relatorio: 'Meu relatório', conversa: 'Estou conversando com alguém', 'ajuda-perto': 'Ajuda perto de você', preparar: 'Preparar meu atendimento', sinais: 'Meus sinais', 'equipe-sinais': 'Área da equipe: vocabulário de Libras' }[nome];
  document.title = `LIVA — ${titulo}`;
  if (!location.hash.includes('#sec-')) window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
}
let a11y = null;
window.addEventListener('hashchange', rotear);
await carregarBase();
rotear();
a11y = iniciarAcessibilidade({ ativarVLibras, vlibrasAtivo });
