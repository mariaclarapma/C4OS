// Área da equipe: grava, treina e avalia o vocabulário de Libras que vem com a LIVA.
// Protótipo com um sinal: MEDO -> "Tenho medo". O arquivo exportado vai para data/sinais-base.json.
import { esc, icone, toast, $ } from '../util.js';
import { lerBase, salvarBase, apagarBaseLocal, baseEhLocal, baseTreinada, avaliarBase, validarBase, NEGATIVO, MINIMO } from '../libras/maos.js';
import { cameraLibras } from '../libras/camera-libras.js';

const SINAL = { texto: 'Medo', frase: 'Tenho medo' };
const POR_VEZ = 5;

export function montar(el) {
  let gravando = null, avaliacao = null, testando = false;

  el.innerHTML = `<div style="max-width:1360px;margin:0 auto;padding:20px;display:flex;flex-direction:column;gap:16px">
    <section class="card" style="position:relative;overflow:hidden">
      <div aria-hidden="true" class="deco circulo" style="right:-60px;top:-60px;width:200px;height:200px;background:var(--roxo)"></div>
      <div style="position:relative;max-width:820px">
        <p class="eyebrow">Área da equipe</p>
        <h1 class="display" style="margin:6px 0 0;font-size:clamp(30px,4vw,50px);line-height:1;color:var(--roxo)">Vocabulário de Libras da LIVA</h1>
        <p style="margin:12px 0 0;font-size:17px;line-height:1.5;color:var(--texto-2)">Grave aqui os sinais que a LIVA reconhece para todas as usuárias, sem cadastro. Protótipo com um sinal: <strong>MEDO</strong>, que vira a frase <strong>“Tenho medo”</strong>. Grave com pessoas fluentes em Libras e peça que uma delas valide o sinal.</p>
      </div>
      <div id="estado" style="position:relative;margin-top:14px" aria-live="polite"></div>
    </section>

    <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start">
      <section class="card" style="flex:999 1 520px;min-width:0;display:flex;flex-direction:column;gap:12px" aria-label="Gravação">
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end">
          <label class="rotulo" style="flex:1 1 220px">Quem está sinalizando (nome ou código)<input id="autor" class="campo" style="min-height:44px" maxlength="40" placeholder="Ex.: Ana, intérprete" autocomplete="off"></label>
          <label style="display:flex;gap:8px;align-items:center;font-size:14px;font-weight:700;min-height:44px"><input type="checkbox" id="validado"> Pessoa fluente em Libras validou o sinal</label>
        </div>
        <div class="controles">
          <button type="button" class="btn btn-roxo" data-e="gravar-sinal">${icone('gravar', { size: 16 })} Gravar MEDO (${POR_VEZ} vezes)</button>
          <button type="button" class="btn btn-contorno" data-e="gravar-outros">${icone('gravar', { size: 16 })} Gravar outros movimentos (${POR_VEZ})</button>
          <button type="button" class="btn btn-contorno" data-e="testar" aria-pressed="false">Testar reconhecimento</button>
        </div>
        <div id="progresso" aria-live="polite"></div>
        <div id="cam"></div>
        <p class="via" style="margin:0">“Outros movimentos” ensina o que <strong>não</strong> é MEDO: coçar o rosto, acenar, ajeitar o cabelo, outros sinais. Sem eles, qualquer gesto poderia virar “Tenho medo”.</p>
      </section>

      <aside class="card" style="flex:1 1 340px;min-width:0;display:flex;flex-direction:column;gap:12px" aria-labelledby="t-av">
        <h2 id="t-av" class="display" style="margin:0;font-size:24px;color:var(--roxo)">Treino e avaliação</h2>
        <button type="button" class="btn btn-laranja" data-e="avaliar" style="align-self:flex-start">Treinar e avaliar</button>
        <div id="avaliacao" aria-live="polite"></div>
        <h3 style="margin:8px 0 0;font-size:16px;color:var(--roxo)">Publicar</h3>
        <p class="via" style="margin:0">Exporte e substitua o arquivo <code>prototipo/data/sinais-base.json</code>. Assim o sinal funciona em qualquer aparelho que abrir a LIVA.</p>
        <div class="controles">
          <button type="button" class="btn btn-sm btn-roxo" data-e="exportar">${icone('baixar', { size: 14 })} Exportar arquivo</button>
          <label for="importar-base" class="btn btn-sm btn-contorno">${icone('subir', { size: 14 })} Importar</label>
          <input id="importar-base" type="file" accept="application/json,.json" class="file-input">
          <button type="button" class="btn btn-sm btn-link" data-e="descartar">Descartar gravações deste computador</button>
        </div>
      </aside>
    </div>

    <section class="card" aria-labelledby="t-grav">
      <h2 id="t-grav" class="display" style="margin:0 0 10px;font-size:24px;color:var(--roxo)">Gravações</h2>
      <div style="overflow-x:auto"><table class="tabela-grav" style="width:100%;border-collapse:collapse;font-size:14px">
        <thead><tr><th>Tipo</th><th>Quem sinalizou</th><th>Quando</th><th>Validado</th><th><span class="sr-only">Ações</span></th></tr></thead>
        <tbody id="grav"></tbody></table></div>
    </section>
  </div>`;

  // Base de trabalho: começa da base publicada e fica neste computador até ser exportada.
  function base() {
    const b = JSON.parse(JSON.stringify(lerBase()));
    if (!b.sinais.find((s) => s.texto === SINAL.texto)) b.sinais.push({ id: 'medo', texto: SINAL.texto, frase: SINAL.frase, exemplos: [], gravacoes: [], validado: false });
    if (!b.sinais.find((s) => s.texto === NEGATIVO)) b.sinais.push({ id: 'outro', texto: NEGATIVO, frase: '', exemplos: [], gravacoes: [] });
    b.sinais.forEach((s) => { s.gravacoes = s.gravacoes || []; while (s.gravacoes.length < s.exemplos.length) s.gravacoes.push({ autor: '?', data: '' }); });
    return b;
  }
  const doTipo = (b, t) => b.sinais.find((s) => s.texto === t);

  const cam = cameraLibras($('#cam', el), {
    modo: 'gravar', altura: 340, dica: 'Mostre do rosto até a cintura: o sinal de MEDO é feito na frente do peito. Grave com o mesmo enquadramento do pitch.',
    aoExemplo: (seq) => {
      if (!gravando) { toast('Toque em “Gravar MEDO” ou “Gravar outros movimentos” antes.'); return; }
      const b = base(), s = doTipo(b, gravando.tipo);
      s.exemplos.push(seq);
      s.gravacoes.push({ autor: gravando.autor, data: new Date().toISOString().slice(0, 16).replace('T', ' '), validado: gravando.validado });
      if (gravando.tipo === SINAL.texto && gravando.validado) s.validado = true;
      salvarBase(b);
      gravando.feitos++;
      if (gravando.feitos >= POR_VEZ) { toast(`${POR_VEZ} gravações salvas.`); gravando = null; }
      avaliacao = null; pintar();
    },
  });

  function pintar() {
    const b = base(), s = doTipo(b, SINAL.texto), n = doTipo(b, NEGATIVO);
    const treinada = baseTreinada(b);
    const faltam = [s.exemplos.length < MINIMO.sinal ? `${MINIMO.sinal - s.exemplos.length} gravação(ões) de MEDO` : '', n.exemplos.length < MINIMO.outros ? `${MINIMO.outros - n.exemplos.length} de outros movimentos` : ''].filter(Boolean);
    const autores = [...new Set(s.gravacoes.map((g) => g.autor))];
    $('#estado', el).innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
      <span class="pill" style="background:${treinada ? '#E8F6EC;color:#14532D' : 'var(--rosa-claro);color:var(--roxo)'}">${treinada ? 'Modelo treinado' : 'Modelo não treinado'}</span>
      <span class="pill" style="background:var(--cinza)">MEDO: ${s.exemplos.length} gravação(ões) · ${autores.length} pessoa(s)</span>
      <span class="pill" style="background:var(--cinza)">Outros movimentos: ${n.exemplos.length}</span>
      <span class="pill" style="background:${s.validado ? '#E8F6EC;color:#14532D' : 'var(--laranja-claro);color:var(--roxo)'}">${s.validado ? 'Sinal validado por pessoa fluente' : 'Sinal ainda não validado'}</span>
      <span class="pill" style="background:var(--cinza)">${baseEhLocal() ? 'Gravações neste computador (não publicadas)' : 'Usando o arquivo publicado'}</span></div>
      ${treinada ? '' : `<p class="aviso aviso-laranja" style="margin:10px 0 0">Enquanto o modelo não estiver treinado, a LIVA informa que o reconhecimento não está disponível. Faltam: ${esc(faltam.join(' e '))}.</p>`}`;
    $('#progresso', el).innerHTML = gravando
      ? `<div class="aviso aviso-laranja" style="margin:0;flex-direction:column;gap:6px"><strong style="font-size:18px">Gravando ${gravando.tipo === NEGATIVO ? 'outros movimentos' : 'MEDO'} · ${esc(gravando.autor)}: ${gravando.feitos + 1} de ${POR_VEZ}</strong>
         <span>${gravando.tipo === NEGATIVO ? 'Faça um gesto qualquer que não seja MEDO' : 'Faça o sinal de MEDO'} e depois abaixe as mãos. Repita até completar.</span>
         <div class="controles"><button type="button" class="btn btn-sm btn-contorno" data-e="parar">Parar</button></div></div>`
      : '';
    el.querySelector('[data-e="testar"]').setAttribute('aria-pressed', testando);
    $('#avaliacao', el).innerHTML = !avaliacao ? '<p class="via" style="margin:0">Testa cada gravação contra as outras, para saber se o modelo acerta antes de publicar.</p>'
      : avaliacao.erro ? `<p class="aviso aviso-rosa" style="margin:0">${esc(avaliacao.erro)}</p>`
      : `<ul class="caso-lista" style="margin:0">
          <li class="ok"><span style="flex:1"><strong>Acerto por gravação: ${pct(avaliacao.exemplo)}</strong><span class="via" style="display:block">${avaliacao.exemplo.acertos} de ${avaliacao.exemplo.n}: cada gravação testada contra as demais</span></span></li>
          <li class="${avaliacao.pessoas ? 'ok' : ''}"><span style="flex:1"><strong>Acerto com pessoa nova: ${avaliacao.pessoas ? pct(avaliacao.pessoas) : 'precisa de 2 ou mais pessoas'}</strong><span class="via" style="display:block">${avaliacao.pessoas ? `${avaliacao.pessoas.acertos} de ${avaliacao.pessoas.n}: cada pessoa testada só com gravações das outras` : 'Mostra se o sinal funciona com quem não gravou. Para o pitch, grave com pelo menos 2 pessoas, e cada uma grava MEDO e outros movimentos.'}</span></span></li></ul>`;
    const linhas = [];
    [s, n].forEach((x) => x.gravacoes.forEach((g, i) => linhas.push(`<tr><td>${x.texto === NEGATIVO ? 'Outro movimento' : '<strong>MEDO</strong> → “Tenho medo”'}</td><td>${esc(g.autor || '?')}</td><td>${esc(g.data || '')}</td><td>${g.validado ? 'Sim' : '—'}</td>
      <td><button type="button" class="btn btn-sm btn-link" data-e="excluir" data-t="${esc(x.texto)}" data-i="${i}" aria-label="Excluir gravação ${i + 1} de ${esc(g.autor || '')}">Excluir</button></td></tr>`)));
    $('#grav', el).innerHTML = linhas.join('') || '<tr><td colspan="5">Nenhuma gravação ainda.</td></tr>';
  }
  const pct = (r) => (r.n ? Math.round((r.acertos / r.n) * 100) + '%' : '—');

  function iniciar(tipo) {
    const autor = $('#autor', el).value.trim();
    if (!autor) { toast('Escreva quem está sinalizando.'); $('#autor', el).focus(); return; }
    if (testando) { testando = false; cam.trocarModo('gravar'); }
    gravando = { tipo, autor, validado: $('#validado', el).checked, feitos: 0 };
    pintar();
    if (!cam.ligada()) cam.ligar().catch((e) => console.error(e));
  }

  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-e]'); if (!b) return;
    const a = b.dataset.e;
    if (a === 'gravar-sinal') iniciar(SINAL.texto);
    if (a === 'gravar-outros') iniciar(NEGATIVO);
    if (a === 'parar') { gravando = null; pintar(); }
    if (a === 'testar') {
      testando = !testando; gravando = null;
      if (testando && !baseTreinada()) toast('O modelo ainda não está treinado: grave mais exemplos.');
      cam.trocarModo(testando ? 'reconhecer' : 'gravar');
      if (testando && !cam.ligada()) cam.ligar().catch((e) => console.error(e));
      pintar();
    }
    if (a === 'avaliar') {
      const bb = base();
      avaliacao = doTipo(bb, SINAL.texto).exemplos.length < 2 || doTipo(bb, NEGATIVO).exemplos.length < 2
        ? { erro: 'Grave pelo menos 2 exemplos de MEDO e 2 de outros movimentos para avaliar.' }
        : avaliarBase(bb);
      pintar();
    }
    if (a === 'excluir') {
      const bb = base(), x = doTipo(bb, b.dataset.t), i = +b.dataset.i;
      if (!confirm('Excluir esta gravação?')) return;
      x.exemplos.splice(i, 1); x.gravacoes.splice(i, 1);
      salvarBase(bb); avaliacao = null; pintar(); cam.repintar();
    }
    if (a === 'exportar') {
      const blob = new Blob([JSON.stringify(base())], { type: 'application/json' });
      const url = URL.createObjectURL(blob), l = document.createElement('a');
      l.href = url; l.download = 'sinais-base.json'; document.body.appendChild(l); l.click(); l.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    }
    if (a === 'descartar' && confirm('Descartar as gravações deste computador? O arquivo publicado continua.')) { apagarBaseLocal(); avaliacao = null; pintar(); cam.repintar(); }
  });
  el.addEventListener('change', async (e) => {
    if (e.target.id !== 'importar-base') return;
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try { salvarBase(validarBase(JSON.parse(await f.text()))); avaliacao = null; pintar(); cam.repintar(); toast('Vocabulário importado.'); }
    catch (err) { toast('Não consegui importar: ' + err.message); }
  });

  pintar();
  return () => cam.destruir();
}
