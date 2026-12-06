// "Estou conversando com alguém": comunicação presencial entre a mulher surda e quem não sabe Libras.
import { esc, icone, toast, $ } from '../util.js';
import { store } from '../store.js';
import { montarRelatorio } from '../caso.js';
import { Leitor, vozDisponivel, ouvir, reconhecimentoDisponivel, mensagemErroVoz } from '../fala.js';
import { telaGrande, traduzirLibras } from '../app.js';
import { cameraLibras, juntarSinal, trocarUltimo } from '../libras/camera-libras.js';

const FRASES = [
  'Sou surda. Uso Libras.',
  'Preciso de um intérprete de Libras.',
  'Pode escrever, por favor?',
  'Quero registrar uma ocorrência de violência digital.',
  'Tenho um relatório pronto. Posso mostrar?',
  'Tenho provas no meu celular.',
  'Pode falar mais devagar e olhando para mim?',
  'Não entendi. Pode repetir?',
  'Preciso de um tempo.',
  'Obrigada.',
];

export function montar(el) {
  let textoEla = '', textoOutro = '', escuta = null, ouvindo = false, editandoId = null, porVoz = false;
  let stream = null, gravador = null, pedacos = [], clipes = [], modoCam = 'libras', porSinais = false, camLibras = null;
  const leitor = new Leitor({ aoMudar: () => {} });
  const H = () => store.get().presencial.historico;
  const setH = (h) => store.set((s) => ({ presencial: Object.assign({}, s.presencial, { historico: h }) }));
  const hora = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  el.innerHTML = `<div style="max-width:1360px;margin:0 auto;padding:20px;display:flex;flex-direction:column;gap:16px">
    <section class="card" style="position:relative;overflow:hidden">
      <div aria-hidden="true" class="deco circulo" style="right:-60px;top:-60px;width:200px;height:200px;background:var(--laranja)"></div>
      <div aria-hidden="true" class="deco meia-lua" style="right:170px;top:0;width:90px;height:45px;background:var(--magenta);transform:rotate(180deg)"></div>
      <div style="position:relative;max-width:760px">
        <p class="eyebrow">Comunicação presencial</p>
        <h1 class="display" style="margin:6px 0 0;font-size:clamp(32px,4.2vw,54px);line-height:1;color:var(--roxo)">Estou conversando com alguém</h1>
        <p style="margin:12px 0 0;font-size:17px;line-height:1.5;color:var(--texto-2)">Para quando você está na delegacia ou num serviço público com alguém que não sabe Libras. Você escreve e mostra em tela grande, com leitura em voz alta. A outra pessoa fala ou digita, e você lê.</p>
      </div>
      <details style="position:relative;margin-top:16px">
        <summary style="cursor:pointer;font-weight:800;color:var(--roxo);min-height:44px;display:flex;align-items:center">O que funciona nesta versão</summary>
        <ul class="status-rec" style="margin-top:8px">
          <li><span class="selo selo-ok">Funciona</span><span>Escrever, frases prontas e mostrar em <strong>tela grande</strong>, inclusive virada para quem está na frente. Funciona sem internet.</span></li>
          <li><span class="selo selo-ok">Funciona</span><span><strong>Leitura em voz alta</strong> com a voz do aparelho.</span></li>
          <li><span class="selo selo-parcial">Sinais cadastrados</span><span><strong>Libras para português pela câmera</strong>: reconhece, no próprio aparelho, os sinais que você ensinou em <a href="#/sinais">Meus sinais</a>, um por vez, e escreve a palavra. Não traduz frases livres em Libras. Confira o texto antes de mostrar.</span></li>
          <li><span class="selo selo-ok">Funciona</span><span><strong>Gravar vídeo</strong> dos seus sinais para mostrar depois a um intérprete. O vídeo fica só nesta tela.</span></li>
          <li><span class="selo selo-parcial">Com internet</span><span><strong>Microfone para texto</strong> (Chrome ou Edge). No Chrome, o áudio vai para um servidor do Google.</span></li>
          <li><span class="selo selo-parcial">Com internet</span><span><strong>Português para Libras automático</strong>: cada mensagem da atendente é enviada ao avatar do <strong>VLibras</strong>, serviço do governo federal, que sinaliza na hora. O texto vai para os servidores do VLibras. A tradução pode errar, principalmente com termos jurídicos.</span></li>
        </ul>
      </details>
    </section>

    <section id="ultima" aria-live="polite"></section>

    <div class="lados">
      <section class="lado lado-ela" aria-labelledby="ela-t">
        <span class="quem" style="background:var(--laranja);color:var(--roxo);align-self:flex-start">${icone('mao', { size: 16 })} <span id="ela-t">Eu · mulher surda</span></span>
        <div class="abas-modo" role="group" aria-label="Câmera" style="align-self:flex-start">
          <button type="button" data-c="modo-cam" data-x="libras" aria-pressed="true">${icone('mao', { size: 14 })} Sinais para texto</button>
          <button type="button" data-c="modo-cam" data-x="video" aria-pressed="false">${icone('gravar', { size: 14 })} Gravar vídeo</button>
        </div>
        <div id="cam-libras"></div>
        <div id="camera-box" hidden></div>
        <div>
          <p class="rotulo" style="margin:0 0 6px">Frases prontas</p>
          <div style="display:flex;flex-wrap:wrap;gap:6px">${FRASES.map((f, i) => `<button type="button" class="chip" style="min-height:40px;font-size:14px" data-c="frase" data-i="${i}">${esc(f)}</button>`).join('')}</div>
        </div>
        <label for="txt-ela" class="rotulo">O que você quer dizer</label>
        <textarea id="txt-ela" class="campo" rows="3" placeholder="Escreva aqui. Você pode corrigir antes de mostrar." style="font-size:18px"></textarea>
        <div class="controles">
          <button type="button" class="btn btn-lg btn-laranja" data-c="mostrar-falar">${icone('alto', { size: 18 })} Mostrar e ler em voz alta</button>
          <button type="button" class="btn btn-contorno" data-c="mostrar">${icone('tela', { size: 16 })} Só mostrar em tela grande</button>
          <a href="#/relatorio?voz=1" class="btn btn-contorno">${icone('doc', { size: 16 })} Meu relato</a>
        </div>
        ${vozDisponivel() ? '' : '<p class="aviso aviso-rosa" style="margin:0">Este navegador não lê em voz alta. A tela grande continua funcionando.</p>'}
      </section>

      <section class="lado lado-outro" aria-labelledby="outro-t">
        <span class="quem" style="background:var(--roxo);color:#fff;align-self:flex-start">${icone('pessoas', { size: 16 })} <span id="outro-t">Atendente · fala português</span></span>
        <p style="margin:0;font-size:15px;line-height:1.5">Para quem está atendendo: toque no microfone e fale devagar, ou digite. Ela lê a sua mensagem na tela e vê a tradução em Libras pelo avatar.</p>
        <div id="mic-box"></div>
        <label for="txt-outro" class="rotulo">Mensagem para ela</label>
        <textarea id="txt-outro" class="campo" rows="3" placeholder="Fale no microfone ou digite aqui." style="font-size:18px"></textarea>
        <div class="controles">
          <button type="button" class="btn btn-lg btn-roxo" data-c="enviar-outro">${icone('enviar', { size: 18 })} Mostrar para ela</button>
          <button type="button" class="btn btn-contorno" data-c="limpar-outro">Apagar</button>
        </div>
        <label style="display:flex;gap:8px;align-items:center;font-size:14px;font-weight:700;min-height:44px"><input type="checkbox" id="auto-libras" ${sessionStorage.getItem('liva:auto-libras') === 'nao' ? '' : 'checked'}> Traduzir para Libras automaticamente (avatar do VLibras)</label>
      </section>
    </div>

    <section class="card" aria-labelledby="hist-t">
      <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center">
        <h2 id="hist-t" class="display" style="margin:0;font-size:26px;color:var(--roxo)">Histórico da conversa</h2>
        <div class="controles">
          <button type="button" class="btn btn-sm btn-contorno" data-c="ao-relatorio">${icone('doc', { size: 14 })} Adicionar ao relatório</button>
          <button type="button" class="btn btn-sm btn-contorno" data-c="limpar-hist">${icone('lixo', { size: 14 })} Limpar conversa</button>
        </div>
      </div>
      <ul class="historico" id="hist" style="margin-top:14px"></ul>
    </section>
  </div>`;

  // ---------- desenho ----------
  function pintarUltima() {
    const ult = [...H()].reverse().find((m) => m.quem === 'outro');
    $('#ultima', el).innerHTML = ult ? `<div class="card-roxo">
      <div aria-hidden="true" class="deco circulo" style="right:-40px;bottom:-40px;width:140px;height:140px;border:22px solid var(--laranja)"></div>
      <p style="position:relative;margin:0;font-size:13px;font-weight:800;letter-spacing:.8px;text-transform:uppercase;color:var(--laranja-texto)">Última mensagem da outra pessoa · ${esc(ult.hora)}</p>
      <p class="vlibras-alvo" style="position:relative;margin:8px 0 0;font-size:clamp(24px,3vw,36px);font-weight:700;line-height:1.3;white-space:pre-wrap">${esc(ult.texto)}</p>
      <div class="controles" style="position:relative;margin-top:14px">
        <button type="button" class="btn btn-laranja" data-c="libras">${icone('mao', { size: 16 })} Ver de novo em Libras</button>
        <button type="button" class="btn btn-contorno-claro" data-c="grande-ultima">${icone('tela', { size: 16 })} Tela grande</button>
      </div></div>` : '';
  }
  function pintarHist() {
    const h = H();
    $('#hist', el).innerHTML = h.length ? h.map((m) => `<li class="${m.quem}">
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center">
        <span class="quem" style="padding:4px 10px;background:${m.quem === 'ela' ? 'var(--laranja)' : 'var(--roxo)'};color:${m.quem === 'ela' ? 'var(--roxo)' : '#fff'}">${m.quem === 'ela' ? 'Eu' : 'Atendente'}</span>
        <span class="via">${esc(m.hora)}${m.via ? ' · ' + esc(m.via) : ''}${m.corrigida ? ' · corrigida' : ''}</span>
      </div>
      ${editandoId === m.id
        ? `<label class="sr-only" for="ed-${m.id}">Corrigir mensagem</label><textarea id="ed-${m.id}" class="campo" rows="2" style="font-size:17px">${esc(m.texto)}</textarea>
           <div class="controles"><button type="button" class="btn btn-sm btn-roxo" data-c="salvar" data-id="${m.id}">Salvar correção</button><button type="button" class="btn btn-sm btn-contorno" data-c="cancelar">Cancelar</button></div>`
        : `<p class="txt">${esc(m.texto)}</p>
           <div class="controles">
             <button type="button" class="btn btn-sm btn-contorno" data-c="repetir" data-id="${m.id}">${icone('repetir', { size: 14 })} Repetir</button>
             ${m.quem === 'outro' ? `<button type="button" class="btn btn-sm btn-contorno" data-c="libras-msg" data-id="${m.id}">${icone('mao', { size: 14 })} Em Libras</button>` : ''}
             <button type="button" class="btn btn-sm btn-contorno" data-c="corrigir" data-id="${m.id}">${icone('editar', { size: 14 })} Corrigir</button>
             <button type="button" class="btn btn-sm btn-link" data-c="excluir" data-id="${m.id}">Excluir</button>
           </div>`}
    </li>`).join('') : `<li style="background:var(--cinza);color:var(--texto-3)">Ainda não há mensagens. Escreva do lado laranja ou peça para a outra pessoa falar do lado roxo.</li>`;
  }
  function pintarCamera() {
    $('#camera-box', el).innerHTML = `<div class="camera" style="max-height:220px">
      ${stream ? `<video id="video" autoplay muted playsinline aria-label="Sua câmera"></video><div class="moldura" aria-hidden="true"></div>
        <span class="ao-vivo">${gravador ? '<span class="ponto-rec"></span>Gravando' : 'Câmera ligada'}</span>
        <div style="position:absolute;left:12px;right:12px;bottom:12px;display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-sm ${gravador ? 'btn-magenta' : 'btn-laranja'}" data-c="gravar">${icone(gravador ? 'parar' : 'gravar', { size: 14 })} ${gravador ? 'Parar gravação' : 'Gravar meus sinais'}</button>
          <button type="button" class="btn btn-sm" style="background:rgba(255,255,255,.92);color:var(--roxo)" data-c="cam-off">Desligar</button></div>`
        : `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;text-align:center">${icone('camera', { size: 32, stroke: '#FF6B1F' })}
          <span style="font-size:14px;color:var(--lilas)">Ligue para se ver ou gravar seus sinais.</span>
          <button type="button" class="btn btn-laranja" data-c="cam-on">Ativar câmera</button></div>`}
    </div>
    <p class="via" style="margin:8px 0 0">A gravação não é traduzida: serve para mostrar depois a um intérprete.</p>
    ${clipes.length ? `<ul style="list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:8px">${clipes.map((c, i) => `<li style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:#fff;border-radius:16px;padding:8px">
      <video src="${c.url}" controls style="width:160px;border-radius:10px" aria-label="Gravação ${i + 1}"></video>
      <span style="font-size:13px;font-weight:700">Gravação ${i + 1} · ${esc(c.hora)}</span>
      <a class="btn btn-sm btn-contorno" href="${c.url}" download="sinais-${i + 1}.webm">${icone('baixar', { size: 14 })} Baixar</a>
      <button type="button" class="btn btn-sm btn-link" data-c="apagar-clipe" data-i="${i}">Apagar</button></li>`).join('')}</ul>` : ''}`;
    const v = $('#video', el); if (v && stream) { v.srcObject = stream; v.play().catch(() => {}); }
  }
  function pintarMic() {
    const tem = reconhecimentoDisponivel();
    $('#mic-box', el).innerHTML = tem
      ? `<button type="button" class="btn btn-lg ${ouvindo ? 'btn-magenta ouvindo' : 'btn-roxo'}" data-c="mic" aria-pressed="${ouvindo}" style="align-self:flex-start">${icone('mic', { size: 20 })} ${ouvindo ? 'Ouvindo… toque para parar' : 'Falar no microfone'}</button>`
      : `<p class="aviso aviso-rosa" style="margin:0">Este navegador não transforma fala em texto. Use o Chrome ou o Edge, ou digite.</p>`;
  }

  // ---------- ações ----------
  function adicionar(quem, texto, via) {
    const m = { id: 'm' + Date.now() + Math.random().toString(36).slice(2, 5), quem, texto, hora: hora(), via };
    setH(H().concat([m]));
    pintarHist(); pintarUltima();
    return m;
  }
  function mostrarEla(texto, falar) {
    const t = telaGrande({ texto, titulo: 'Mensagem dela para você', virar: false, falar: true });
    if (falar && vozDisponivel()) t.leitor.falar(texto);
  }
  function mostrarOutro(texto) { telaGrande({ texto, titulo: 'Mensagem para você', falar: false, libras: true }); }
  async function alternarMic() {
    if (ouvindo) { escuta && escuta.parar(); return; }
    const base = textoOutro ? textoOutro + ' ' : '';
    ouvindo = true; pintarMic();
    escuta = await ouvir({
      aoParcial: (fin, parc) => { porVoz = true; textoOutro = base + fin + (parc ? ' ' + parc : ''); $('#txt-outro', el).value = textoOutro; },
      aoFim: () => { ouvindo = false; escuta = null; pintarMic(); },
      aoErro: (c) => { ouvindo = false; escuta = null; if (c !== 'aborted') toast(mensagemErroVoz(c)); pintarMic(); },
    });
    if (!escuta) { ouvindo = false; pintarMic(); }
  }
  async function ligarCamera() {
    try { stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false }); }
    catch (e) { toast('Não foi possível abrir a câmera. Verifique a permissão no navegador.'); }
    pintarCamera();
  }
  function desligarCamera(repintar = true) { if (gravador) gravador.stop(); if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; gravador = null; if (repintar) pintarCamera(); }
  function trocarModoCam(m) {
    modoCam = m;
    el.querySelectorAll('[data-c="modo-cam"]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.x === m));
    $('#cam-libras', el).hidden = m !== 'libras';
    $('#camera-box', el).hidden = m !== 'video';
    if (m === 'video') camLibras.desligar(); else desligarCamera();
  }
  const escreverEla = () => { const t = $('#txt-ela', el); t.value = textoEla; };
  function alternarGravacao() {
    if (gravador) { gravador.stop(); return; }
    if (!window.MediaRecorder) { toast('Este navegador não grava vídeo.'); return; }
    pedacos = [];
    gravador = new MediaRecorder(stream);
    gravador.ondataavailable = (e) => e.data.size && pedacos.push(e.data);
    gravador.onstop = () => {
      const url = URL.createObjectURL(new Blob(pedacos, { type: gravador?.mimeType || 'video/webm' }));
      clipes.push({ url, hora: hora() }); gravador = null; pintarCamera();
    };
    gravador.start(); pintarCamera();
  }

  el.addEventListener('change', (e) => { if (e.target.id === 'auto-libras') sessionStorage.setItem('liva:auto-libras', e.target.checked ? 'sim' : 'nao'); });
  el.addEventListener('input', (e) => {
    if (e.target.id === 'txt-ela') { textoEla = e.target.value; if (!textoEla) porSinais = false; }
    if (e.target.id === 'txt-outro') textoOutro = e.target.value;
  });
  el.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    const c = b.dataset.c, id = b.dataset.id;
    if (c === 'frase') { textoEla = FRASES[+b.dataset.i]; $('#txt-ela', el).value = textoEla; $('#txt-ela', el).focus(); }
    if (c === 'mostrar' || c === 'mostrar-falar') {
      const t = textoEla.trim(); if (!t) { toast('Escreva ou escolha uma frase primeiro.'); return; }
      adicionar('ela', t, (porSinais ? 'sinais reconhecidos pela câmera e revisados, ' : '') + (c === 'mostrar-falar' ? 'mostrada e lida em voz alta' : 'mostrada na tela'));
      textoEla = ''; porSinais = false; $('#txt-ela', el).value = '';
      mostrarEla(t, c === 'mostrar-falar');
    }
    if (c === 'enviar-outro') {
      const t = textoOutro.trim(); if (!t) { toast('Fale no microfone ou digite a mensagem.'); return; }
      if (escuta) escuta.parar();
      adicionar('outro', t, porVoz ? 'falada e transcrita' : 'digitada'); porVoz = false;
      textoOutro = ''; $('#txt-outro', el).value = '';
      $('#ultima', el).scrollIntoView({ behavior: 'smooth', block: 'start' });
      if ($('#auto-libras', el).checked) traduzirLibras(t).catch((e) => console.error(e));
    }
    if (c === 'limpar-outro') { porVoz = false; textoOutro = ''; $('#txt-outro', el).value = ''; }
    if (c === 'mic') alternarMic().catch((e) => console.error(e));
    if (c === 'libras') { const u = [...H()].reverse().find((m) => m.quem === 'outro'); if (u) traduzirLibras(u.texto).catch((e) => console.error(e)); }
    if (c === 'libras-msg') { const m = H().find((x) => x.id === id); if (m) traduzirLibras(m.texto).catch((e) => console.error(e)); }
    if (c === 'grande-ultima') { const u = [...H()].reverse().find((m) => m.quem === 'outro'); u && mostrarOutro(u.texto); }
    if (c === 'repetir') { const m = H().find((x) => x.id === id); if (m) m.quem === 'ela' ? mostrarEla(m.texto, true) : mostrarOutro(m.texto); }
    if (c === 'corrigir') { editandoId = id; pintarHist(); $(`#ed-${id}`, el)?.focus(); }
    if (c === 'cancelar') { editandoId = null; pintarHist(); }
    if (c === 'salvar') {
      const v = $(`#ed-${id}`, el).value.trim();
      if (v) setH(H().map((m) => (m.id === id ? Object.assign({}, m, { texto: v, corrigida: true }) : m)));
      editandoId = null; pintarHist(); pintarUltima();
    }
    if (c === 'excluir') { setH(H().filter((m) => m.id !== id)); pintarHist(); pintarUltima(); }
    if (c === 'limpar-hist') { if (H().length && confirm('Apagar todo o histórico desta conversa?')) { setH([]); pintarHist(); pintarUltima(); } }
    if (c === 'ao-relatorio') {
      if (!H().length) { toast('Ainda não há mensagens para adicionar.'); return; }
      const txt = 'Conversa presencial registrada pela LIVA:\n' + H().map((m) => `[${m.hora}] ${m.quem === 'ela' ? 'Vítima' : 'Atendente'}: ${m.texto}`).join('\n');
      store.set((s) => { const r = s.relatorio || montarRelatorio(s); return { relatorio: Object.assign({}, r, { complemento: (r.complemento ? r.complemento + '\n\n' : '') + txt }) }; });
      toast('Conversa adicionada ao seu relatório, em “Informações complementares”.');
    }
    if (c === 'modo-cam') trocarModoCam(b.dataset.x);
    if (c === 'cam-on') ligarCamera().catch((e) => console.error(e));
    if (c === 'cam-off') desligarCamera();
    if (c === 'gravar') alternarGravacao();
    if (c === 'apagar-clipe') { const i = +b.dataset.i; URL.revokeObjectURL(clipes[i].url); clipes.splice(i, 1); pintarCamera(); }
  });

  camLibras = cameraLibras($('#cam-libras', el), {
    modo: 'reconhecer', altura: 220,
    aoSinal: (r) => { textoEla = juntarSinal(textoEla, r.texto); porSinais = true; escreverEla(); },
    aoTrocar: (antigo, novo) => { textoEla = trocarUltimo(textoEla, antigo, novo); escreverEla(); },
  });
  pintarUltima(); pintarHist(); pintarCamera(); pintarMic();
  return () => { camLibras.destruir(); leitor.parar(); escuta && escuta.parar(); desligarCamera(false); el.querySelectorAll('video').forEach((v) => v.removeAttribute('src')); clipes.forEach((c) => URL.revokeObjectURL(c.url)); };
}
