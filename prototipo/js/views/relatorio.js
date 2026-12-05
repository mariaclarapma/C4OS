// Relatório da denúncia + "Preciso contar o que aconteceu, mas não tenho intérprete".
import { esc, icone, toast, tamanho, hoje, $ } from '../util.js';
import { store } from '../store.js';
import { SECOES, montarRelatorio, relatorioHTML, relatoCompleto, relatoResumo } from '../caso.js';
import { Leitor, vozDisponivel, vozesPt, quandoVozesCarregarem, avisoVozRemota } from '../fala.js';
import { telaGrande } from '../app.js';
import { ligarLateral } from './lateral.js';

export function montar(el, params) {
  let editando = false, versao = 'completo', vozURI = sessionStorage.getItem('liva:voz') || '', vel = 1;
  const S = () => store.get();
  if (!S().relatorio) store.set((s) => ({ relatorio: montarRelatorio(s), criado: s.criado || hoje() }));

  el.innerHTML = `<div class="pagina">
    <div class="principal" style="display:flex;flex-direction:column;gap:16px">
      <section id="sec-voz" class="voz nao-imprimir" aria-labelledby="voz-t"></section>
      <section class="chat-col" style="height:auto;min-height:0" aria-label="Relatório da denúncia">
        <div class="chat-head nao-imprimir" id="barra-rel"></div>
        <div id="aviso-rel"></div>
        <div style="padding:clamp(14px,3vw,32px);background:var(--cinza-2)"><article class="doc" id="doc"></article></div>
      </section>
    </div>
    <aside class="lateral nao-imprimir" id="lat" aria-label="Seu caso"></aside></div>`;
  const lateral = ligarLateral($('#lat', el), () => location.hash = '#/chat');

  // ---------- Voz ----------
  const leitor = new Leitor({ aoMudar: () => pintarControles() });
  const textoVoz = () => {
    const v = S().voz || {};
    return versao === 'completo' ? v.completo ?? relatoCompleto(S()) : v.resumo ?? relatoResumo(S());
  };
  const salvarVoz = (t) => store.set((s) => ({ voz: Object.assign({}, s.voz, { [versao]: t }) }));

  function pintarVoz() {
    const box = $('#sec-voz', el);
    const tem = vozDisponivel();
    box.innerHTML = `
      <div aria-hidden="true" class="deco circulo" style="right:-60px;top:-60px;width:180px;height:180px;background:var(--roxo)"></div>
      <div aria-hidden="true" class="deco meia-lua" style="right:150px;top:0;width:80px;height:40px;background:var(--magenta);transform:rotate(180deg)"></div>
      <div style="position:relative;max-width:720px">
        <p style="margin:0;font-weight:800;font-size:13px;letter-spacing:1.2px;text-transform:uppercase">Sem intérprete de Libras</p>
        <h2 id="voz-t" class="display" style="margin:6px 0 0;font-size:clamp(28px,3.4vw,42px);line-height:1.02">Preciso contar o que aconteceu, mas não tenho intérprete</h2>
        <p style="margin:10px 0 0;font-size:17px;line-height:1.5;font-weight:500">Na delegacia ou numa ligação, o celular lê o seu relato em voz alta. Você também pode mostrar o texto em letras grandes.</p>
      </div>
      <div class="voz-painel" style="position:relative">
        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center">
          <div class="abas-modo" role="group" aria-label="Versão do relato">
            <button type="button" data-v="versao" data-x="completo" aria-pressed="${versao === 'completo'}">Relato completo</button>
            <button type="button" data-v="versao" data-x="resumo" aria-pressed="${versao === 'resumo'}">Versão resumida</button>
          </div>
          <button type="button" class="btn btn-sm btn-contorno" data-v="refazer">${icone('repetir', { size: 14 })} Refazer a partir do relatório</button>
        </div>
        <label for="texto-voz" class="rotulo" style="margin-top:14px">Texto que será lido. Você pode editar antes de ouvir.</label>
        <textarea id="texto-voz" class="campo" rows="${versao === 'completo' ? 8 : 4}" style="margin-top:6px;font-size:17px">${esc(textoVoz())}</textarea>
        <div id="lendo" aria-live="polite" style="margin-top:12px"></div>
        <div class="controles" id="controles" style="margin-top:12px"></div>
        ${tem ? `<div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:12px;align-items:flex-end">
          <label class="rotulo">Velocidade<select id="vel" class="campo" style="min-height:44px;width:auto">
            ${[[0.8, 'Devagar'], [1, 'Normal'], [1.2, 'Rápida']].map(([v, t]) => `<option value="${v}" ${v === vel ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
          <label class="rotulo" style="flex:1 1 220px">Voz<select id="voz-sel" class="campo" style="min-height:44px"></select></label>
        </div><div id="aviso-voz" style="margin-top:10px"></div>`
        : `<p class="aviso aviso-rosa" style="margin:12px 0 0">Este navegador não tem leitura em voz alta. Use “Mostrar em letras grandes”.</p>`}
      </div>`;
    pintarVozes(); pintarControles();
  }
  function pintarVozes() {
    const sel = $('#voz-sel', el); if (!sel) return;
    const vs = vozesPt();
    if (!vozURI && vs[0]) vozURI = vs[0].voiceURI;
    sel.innerHTML = vs.length
      ? vs.map((v) => `<option value="${esc(v.voiceURI)}" ${v.voiceURI === vozURI ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)}) · ${v.localService ? 'no aparelho' : 'pela internet'}</option>`).join('')
      : '<option value="">Nenhuma voz em português encontrada</option>';
    const av = $('#aviso-voz', el);
    if (av) av.innerHTML = vs.length ? avisoVozRemota(vozURI) : `<p class="aviso aviso-rosa" style="margin:0">Não encontrei voz em português neste aparelho. Instale uma voz nas configurações de acessibilidade do sistema, ou use “Mostrar em letras grandes”.</p>`;
  }
  function pintarControles() {
    const box = $('#controles', el); if (!box) return;
    const e = leitor.estado, tem = vozDisponivel();
    box.innerHTML = `
      ${tem ? `
      <button type="button" class="btn btn-lg btn-roxo" data-v="ouvir" ${e === 'falando' || e === 'pausado' ? 'hidden' : ''}>${icone('play', { size: 18 })} Ouvir ${versao === 'completo' ? 'relato completo' : 'versão resumida'}</button>
      <button type="button" class="btn btn-lg btn-roxo" data-v="pausar" ${e === 'falando' ? '' : 'hidden'}>${icone('pausa', { size: 18 })} Pausar</button>
      <button type="button" class="btn btn-lg btn-roxo" data-v="continuar" ${e === 'pausado' ? '' : 'hidden'}>${icone('play', { size: 18 })} Continuar</button>
      <button type="button" class="btn btn-contorno" data-v="repetir" ${leitor.lista.length ? '' : 'disabled'}>${icone('repetir', { size: 16 })} Repetir</button>
      <button type="button" class="btn btn-contorno" data-v="parar" ${e === 'falando' || e === 'pausado' ? '' : 'disabled'}>${icone('parar', { size: 16 })} Parar</button>` : ''}
      <button type="button" class="btn btn-lg btn-laranja" data-v="grande">${icone('tela', { size: 18 })} Mostrar em letras grandes</button>`;
    const lendo = $('#lendo', el);
    if (lendo) {
      if ((e === 'falando' || e === 'pausado') && leitor.lista[leitor.i]) {
        lendo.innerHTML = `<p class="aviso aviso-laranja" style="margin:0;font-size:20px;font-weight:700">${e === 'pausado' ? 'Pausado em' : 'Lendo agora'} (${leitor.i + 1} de ${leitor.lista.length}): “${esc(leitor.lista[leitor.i])}”</p>`;
      } else if (e === 'erro') {
        lendo.innerHTML = `<p class="aviso aviso-rosa" style="margin:0">A leitura parou (${esc(leitor.erro || 'erro')}). Tente de novo ou escolha outra voz.</p>`;
      } else lendo.innerHTML = '';
    }
  }

  // ---------- Documento ----------
  function pintarBarra() {
    $('#barra-rel', el).innerHTML = `
      <a href="#/chat" class="btn btn-sm" style="background:var(--cinza);color:var(--roxo)">${icone('voltar', { size: 16, width: 2.4 })} Voltar à conversa</a>
      <div class="controles">
        <button type="button" class="btn btn-contorno" data-r="editar" aria-pressed="${editando}">${icone('editar', { size: 16 })} ${editando ? 'Concluir edição' : 'Editar'}</button>
        <button type="button" class="btn btn-contorno" data-r="complementar">Complementar</button>
        <button type="button" class="btn btn-contorno" data-r="imprimir">${icone('imprimir', { size: 16 })} Imprimir / PDF</button>
        <button type="button" class="btn btn-laranja" data-r="baixar">${icone('baixar', { size: 16, width: 2.4 })} Baixar relatório</button>
      </div>`;
    const s = S(), vazio = !Object.keys(s.ans).length && !s.arquivos.length;
    $('#aviso-rel', el).innerHTML = vazio ? `<p class="aviso aviso-laranja nao-imprimir" style="margin:0;border-radius:0">${icone('info', { size: 18 })}<span>Você ainda não conversou com a LIVA. O relatório fica completo depois da conversa, mas você já pode escrever nele em “Editar”. <a href="#/chat">Ir para a conversa</a></span></p>` : '';
  }
  function pintarDoc() {
    const s = S(), r = s.relatorio;
    $('#doc', el).innerHTML = `
      <div class="doc-topo">
        <div aria-hidden="true" class="deco circulo" style="right:-50px;top:-50px;width:170px;height:170px;background:var(--laranja)"></div>
        <div aria-hidden="true" class="deco meia-lua" style="right:120px;bottom:0;width:80px;height:40px;background:var(--magenta)"></div>
        <p class="display" style="position:relative;margin:0;font-size:22px">LIVA</p>
        <h1 class="display" style="position:relative;margin:14px 0 0;font-size:32px;line-height:1.05;max-width:520px">Relatório de ocorrência de violência digital</h1>
        <p style="position:relative;margin:12px 0 0;font-size:14px;color:var(--lilas)">Referência ${esc(s.protocolo)} · Gerado em ${esc(s.criado || hoje())} · Organizado pela própria vítima com apoio da LIVA</p>
      </div>
      <div class="doc-corpo">
        ${SECOES.map(([k, t], i) => `<section style="display:flex;flex-direction:column;gap:8px">
          <h3 id="h-${k}"><span>${i + 1}</span>${t}</h3>
          ${editando
            ? `<textarea class="campo" data-sec="${k}" aria-labelledby="h-${k}" rows="${['relato', 'enquadramento', 'proximos'].includes(k) ? 5 : 3}" style="border-color:var(--magenta);background:var(--rosa-suave);font-size:15px" placeholder="${k === 'complemento' ? 'Acrescente o que quiser: novas mensagens, testemunhas, outros detalhes…' : ''}">${esc(r[k] || '')}</textarea>`
            : `<p class="valor" style="color:${r[k] ? 'var(--tinta)' : 'var(--texto-4)'}">${esc(r[k] || 'Nada acrescentado. Use “Complementar” para incluir mais informações.')}</p>`}
        </section>`).join('')}
        <section style="display:flex;flex-direction:column;gap:10px">
          <h3><span>${SECOES.length + 1}</span>Evidências anexadas</h3>
          ${s.arquivos.length ? `<div class="tabela-box"><table><thead><tr><th scope="col">Arquivo</th><th scope="col">Tipo</th><th scope="col">Tamanho</th><th scope="col">Última alteração</th><th scope="col">Impressão digital (SHA-256)</th></tr></thead><tbody>
            ${s.arquivos.map((f) => `<tr><td style="font-weight:700;word-break:break-all">${esc(f.nome)}${editando ? ` <button type="button" class="btn btn-sm" style="min-height:30px;margin-left:6px;border:1px solid var(--magenta-texto);color:var(--magenta-texto);background:#fff" data-r="remover" data-fid="${esc(f.fid)}">Remover</button>` : ''}</td>
              <td>${esc(f.tipo.split('/')[1] || f.tipo)}</td><td>${tamanho(f.tamanho)}</td><td>${esc(f.modificado)}</td><td style="font-family:ui-monospace,monospace;font-size:12px;color:var(--texto-3)" title="${esc(f.hash)}">${esc(f.hash.length > 40 ? f.hash.slice(0, 16) + '…' + f.hash.slice(-8) : f.hash)}</td></tr>`).join('')}
            </tbody></table></div>` : `<p class="valor muted">Nenhum arquivo anexado até agora.</p>`}
          ${editando ? `<label for="arq3" class="btn btn-contorno" style="align-self:flex-start;border-style:dashed;border-color:var(--magenta)">${icone('mais', { size: 16 })} Adicionar arquivo</label><input id="arq3" type="file" multiple class="file-input">` : ''}
        </section>
        <p style="margin:6px 0 0;padding:14px 16px;border-radius:12px;background:var(--cinza);font-size:13px;line-height:1.5;color:var(--texto-2)">Este documento foi organizado pela vítima com apoio da LIVA, a partir das informações que ela escolheu fornecer. Dados pessoais de identificação serão informados diretamente à autoridade. A LIVA orienta e organiza; não substitui advogada, Defensoria Pública nem polícia. A pessoa comunicante é surda e solicita atendimento com intérprete de Libras ou por escrito.</p>
      </div>`;
  }

  function baixar() {
    const blob = new Blob([relatorioHTML(S())], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `relatorio-${S().protocolo}.html`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    toast('Relatório baixado. O arquivo ficou só no seu aparelho.');
  }
  function aoArquivos(input) {
    const lista = Array.from(input.files || []);
    const novos = lista.map((f, i) => ({ fid: 'f' + Date.now() + i, nome: f.name, tamanho: f.size, tipo: f.type || 'arquivo', modificado: new Date(f.lastModified).toLocaleString('pt-BR'), hash: 'calculando…' }));
    store.set((s) => ({ arquivos: s.arquivos.concat(novos) }));
    lista.forEach((f, i) => f.arrayBuffer().then((b) => crypto.subtle.digest('SHA-256', b)).then((h) => {
      const hex = Array.from(new Uint8Array(h)).map((x) => x.toString(16).padStart(2, '0')).join('');
      store.set((s) => ({ arquivos: s.arquivos.map((x) => (x.fid === novos[i].fid ? Object.assign({}, x, { hash: hex }) : x)) }));
      pintarDoc();
    }).catch(() => {}));
    pintarDoc();
  }

  // ---------- eventos ----------
  el.addEventListener('click', (e) => {
    const v = e.target.closest('[data-v]');
    if (v) {
      const a = v.dataset.v, texto = ($('#texto-voz', el) || {}).value || '';
      if (a === 'versao') { leitor.parar(); versao = v.dataset.x; pintarVoz(); }
      if (a === 'refazer') { leitor.parar(); salvarVoz(null); pintarVoz(); toast('Texto refeito a partir do relatório.'); }
      if (a === 'ouvir') { leitor.vozURI = vozURI; leitor.vel = vel; if (!leitor.falar(texto)) toast('Não há texto para ler.'); }
      if (a === 'pausar') leitor.pausar();
      if (a === 'continuar') { leitor.vel = vel; leitor.vozURI = vozURI; leitor.continuar(); }
      if (a === 'repetir') { leitor.vel = vel; leitor.vozURI = vozURI; if (leitor.lista.length) leitor.repetir(); else leitor.falar(texto); }
      if (a === 'parar') leitor.parar();
      if (a === 'grande') { leitor.parar(); const t = telaGrande({ texto, titulo: 'Relato para mostrar ao atendente', libras: false }); t.leitor.vozURI = vozURI; t.leitor.vel = vel; }
      return;
    }
    const r = e.target.closest('[data-r]'); if (!r) return;
    const a = r.dataset.r;
    if (a === 'editar') { editando = !editando; pintarBarra(); pintarDoc(); }
    if (a === 'complementar') { editando = true; pintarBarra(); pintarDoc(); const t = $('[data-sec="complemento"]', el); t && (t.scrollIntoView({ block: 'center' }), t.focus()); }
    if (a === 'imprimir') window.print();
    if (a === 'baixar') baixar();
    if (a === 'remover') { const fid = r.dataset.fid; store.set((s) => ({ arquivos: s.arquivos.filter((x) => x.fid !== fid) })); pintarDoc(); }
  });
  el.addEventListener('input', (e) => {
    if (e.target.id === 'texto-voz') { if (leitor.estado !== 'parado') leitor.parar(); salvarVoz(e.target.value); }
    const k = e.target.dataset.sec;
    if (k) store.set((s) => ({ relatorio: Object.assign({}, s.relatorio, { [k]: e.target.value }) }));
    // O texto para voz acompanha o relatório enquanto não foi editado à mão.
    if (k && (S().voz || {})[versao] == null) { const t = $('#texto-voz', el); if (t) t.value = textoVoz(); }
  });
  el.addEventListener('change', (e) => {
    if (e.target.id === 'vel') { vel = parseFloat(e.target.value); leitor.vel = vel; }
    if (e.target.id === 'voz-sel') { vozURI = e.target.value; sessionStorage.setItem('liva:voz', vozURI); leitor.vozURI = vozURI; pintarVozes(); }
    if (e.target.id === 'arq3') aoArquivos(e.target);
  });

  pintarVoz(); pintarBarra(); pintarDoc();
  const pararVozes = quandoVozesCarregarem(pintarVozes);
  if (params.get('voz')) { const sec = $('#sec-voz', el); sec.scrollIntoView({ behavior: 'smooth' }); setTimeout(() => $('#texto-voz', el)?.focus({ preventScroll: true }), 400); }

  return () => { leitor.parar(); lateral.desligar(); pararVozes && pararVozes(); };
}

