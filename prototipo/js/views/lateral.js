// Painel lateral "Seu caso" (usado no chat e no relatório).
import { esc, icone } from '../util.js';
import { store } from '../store.js';

export function htmlLateral(s, confirmandoApagar) {
  const a = s.ans, sk = s.pulos;
  const fmt = (k, v) => (v ? { v, ok: true } : sk[k] ? { v: sk[k], ok: false } : { v: 'Ainda não informado', ok: false });
  const itens = [
    ['Data e horário', fmt('quando', a.quando)],
    ['Plataformas', fmt('plataformas', a.plataformas && a.plataformas.join(', '))],
    ['Links e perfis', fmt('links', a.links)],
    ['Local', fmt('local', a.local)],
    ['Descrição', fmt('descricao', a.descricao && (a.descricao.length > 70 ? a.descricao.slice(0, 70) + '…' : a.descricao))],
    ['Arquivos', s.arquivos.length ? { v: s.arquivos.length + ' arquivo(s) guardado(s)', ok: true } : fmt('arquivos', null)],
  ];
  const feitos = itens.filter((i) => i[1].ok).length;
  return `
  <div class="card">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
      <h2 class="display" style="margin:0;font-size:24px;color:var(--roxo)">Seu caso</h2>
      <span class="pill" style="background:var(--laranja-claro);color:var(--roxo)">${feitos} de 6</span>
    </div>
    <div class="barra" aria-hidden="true"><div style="width:${Math.round((feitos / 6) * 100)}%"></div></div>
    <p style="margin:10px 0 0;font-size:14px;line-height:1.45;color:var(--texto-3)">O que ajuda numa denúncia. Você pode completar depois.</p>
    <ul class="caso-lista">${itens.map(([l, x]) => `<li class="${x.ok ? 'ok' : ''}"><span class="marca" aria-hidden="true">${x.ok ? icone('check', { size: 14, stroke: '#2A0F45', width: 3.2 }) : ''}</span>
      <span style="min-width:0"><strong style="display:block;font-size:15px;color:var(--roxo)">${l}<span class="sr-only">: ${x.ok ? 'preenchido' : 'pendente'}</span></strong><span style="display:block;font-size:13px;line-height:1.4;color:var(--texto-3);overflow-wrap:anywhere">${esc(x.v)}</span></span></li>`).join('')}</ul>
  </div>
  <div class="card-roxo">
    <div aria-hidden="true" class="deco circulo" style="right:-30px;bottom:-30px;width:110px;height:110px;border:18px solid var(--magenta)"></div>
    <p style="position:relative;margin:0;font-weight:800;font-size:17px">Guardado só neste aparelho</p>
    <p style="position:relative;margin:6px 0 0;font-size:14px;line-height:1.5;color:var(--lilas);max-width:240px">Seu relato e suas provas não vão para nenhum servidor sem você aprovar.</p>
    ${confirmandoApagar
      ? `<div style="position:relative;margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span style="font-size:14px;font-weight:700">Apagar tudo mesmo?</span>
         <button type="button" class="btn btn-sm btn-laranja" data-lat="apagar-sim">Sim, apagar</button>
         <button type="button" class="btn btn-sm btn-contorno-claro" data-lat="apagar-nao">Cancelar</button></div>`
      : `<button type="button" class="btn btn-contorno-claro" style="position:relative;margin-top:14px" data-lat="apagar">${icone('lixo', { size: 16 })} Apagar tudo</button>`}
  </div>`;
}

// Liga os botões do painel e repinta a cada mudança do caso.
export function ligarLateral(raiz, aoApagar) {
  let confirmando = false;
  const pintar = () => { raiz.innerHTML = htmlLateral(store.get(), confirmando); };
  raiz.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lat]'); if (!b) return;
    if (b.dataset.lat === 'apagar') confirmando = true;
    if (b.dataset.lat === 'apagar-nao') confirmando = false;
    if (b.dataset.lat === 'apagar-sim') { confirmando = false; store.apagarTudo(); aoApagar && aoApagar(); }
    pintar();
  });
  pintar();
  const desligar = store.ouvir(pintar);
  return { pintar, desligar };
}
