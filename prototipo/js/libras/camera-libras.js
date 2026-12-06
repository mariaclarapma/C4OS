// Componente de câmera que reconhece os sinais cadastrados (ou grava exemplos novos).
import { esc, icone } from '../util.js';
import { carregarModelo, Segmentador, temSinais, CONEXOES } from './maos.js';
import { reconhecer, usaServico, nomeServico } from './reconhecedor.js';

// opcoes: { modo: 'reconhecer' | 'gravar', aoSinal(res), aoTrocar(antigo, novo), aoExemplo(seq), altura }
export function cameraLibras(raiz, opcoes) {
  let stream = null, modelo = null, rodando = false, raf = 0, ultimoTempo = -1, estado = 'desligada', ultimo = null, erro = '';
  const seg = new Segmentador((seq, brutos) => aoSegmento(seq, brutos));
  let consultando = false, borda = false;
  const altura = opcoes.altura || 240;
  const dica = opcoes.dica || '';

  raiz.innerHTML = `<div class="libras-cam">
    <div class="camera" style="max-height:none;width:min(100%, ${Math.round(altura * 4 / 3)}px);height:auto;aspect-ratio:4/3">
      <video playsinline muted aria-label="Sua câmera"></video>
      <canvas aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;transform:scaleX(-1);pointer-events:none"></canvas>
      <div class="moldura" aria-hidden="true"></div>
      <span class="ao-vivo" data-selo hidden></span>
      <div data-capa style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;text-align:center">
        ${icone('camera', { size: 34, stroke: '#FF6B1F' })}
        <span style="font-size:14px;color:var(--lilas);max-width:300px">${dica ? esc(dica) : opcoes.modo === 'gravar' ? 'Ligue a câmera para gravar os exemplos do sinal.' : 'Ligue a câmera e faça os sinais que você cadastrou. O vídeo não sai do aparelho.'}</span>
        <button type="button" class="btn btn-laranja" data-cl="ligar">${icone('camera', { size: 16 })} Ligar câmera</button>
      </div>
      <button type="button" class="btn btn-sm" data-cl="desligar" hidden style="position:absolute;right:10px;bottom:10px;background:rgba(255,255,255,.92);color:var(--roxo)">Desligar</button>
    </div>
    <div data-status aria-live="polite" style="margin-top:8px"></div>
  </div>`;
  const video = raiz.querySelector('video'), canvas = raiz.querySelector('canvas'), ctx = canvas.getContext('2d');
  const $s = (s) => raiz.querySelector(s);

  function pintarStatus() {
    const selo = $s('[data-selo]'), st = $s('[data-status]');
    $s('[data-capa]').hidden = !!stream;
    $s('[data-cl="desligar"]').hidden = !stream;
    selo.hidden = !stream;
    const rot = { carregando: 'Carregando modelo de mãos…', pronta: 'Pronta: faça um sinal', mao: 'Mão detectada', sinalizando: 'Lendo o sinal…', parado: 'Abaixe as mãos ou mexa para o próximo sinal' }[estado] || '';
    selo.innerHTML = `<span class="ponto-rec"></span>${esc(rot)}`;
    if (erro) { st.innerHTML = `<p class="aviso aviso-rosa" style="margin:0">${esc(erro)}</p>`; return; }
    if (!stream) { st.innerHTML = ''; return; }
    if (estado === 'carregando') { st.innerHTML = `<p class="aviso aviso-info" style="margin:0">Baixando o modelo de reconhecimento de mãos (cerca de 23 MB, só na primeira vez). Ele roda no seu aparelho.</p>`; return; }
    const servico = opcoes.modo === 'reconhecer' && usaServico();
    const fonte = opcoes.modo === 'reconhecer' ? `<p class="via" style="margin:6px 0 0">Reconhecimento: ${servico ? `${esc(nomeServico())} (serviço externo; só os pontos das mãos são enviados)` : 'vocabulário da LIVA e Meus sinais, neste aparelho'}</p>` : '';
    const aviso = borda ? `<p class="aviso aviso-rosa" style="margin:0 0 6px">A mão está saindo da imagem. Afaste-se um pouco ou incline a tela para baixo: o sinal precisa aparecer inteiro, inclusive na frente do peito.</p>` : '';
    st.innerHTML = '';
    if (aviso) { st.innerHTML = aviso; st.insertAdjacentHTML('beforeend', '<div data-resto></div>'); }
    const alvo = aviso ? st.querySelector('[data-resto]') : st;
    pintarResto(alvo, fonte, servico);
  }
  function pintarResto(st, fonte, servico) {
    if (consultando) { st.innerHTML = `<p class="aviso aviso-info" style="margin:0">Consultando ${esc(nomeServico())}…</p>`; return; }
    if (opcoes.modo === 'reconhecer' && !servico && !temSinais()) {
      st.innerHTML = `<p class="aviso aviso-laranja" style="margin:0">${icone('info', { size: 18 })}<span><strong>Reconhecimento de Libras indisponível.</strong> Nenhum sinal foi gravado e treinado ainda: a equipe grava o vocabulário da LIVA na <a href="#/equipe-sinais">área da equipe</a>, e você pode ensinar os seus em <a href="#/sinais">Meus sinais</a>. Enquanto isso, escreva a mensagem.</span></p>`; return;
    }
    if (ultimo && opcoes.modo === 'reconhecer') {
      if (ultimo.erroServico) { st.innerHTML = `<p class="aviso aviso-rosa" style="margin:0">${esc(ultimo.erroServico)} Escreva a mensagem ou tente de novo.</p>${fonte}`; return; }
      const repetir = `<button type="button" class="chip" style="min-height:34px;font-size:13px;padding:0 10px" data-cl="repetir">Repetir o sinal</button>`;
      st.innerHTML = (ultimo.aviso ? `<p class="aviso aviso-laranja" style="margin:0 0 6px">${esc(ultimo.aviso)}</p>` : '') + (ultimo.ok
        ? `<div class="aviso aviso-verde" style="margin:0;flex-wrap:wrap;align-items:center"><span>Reconhecido: <strong style="font-size:17px">${esc(ultimo.texto)}</strong>${ultimo.confianca != null ? ` · confiança ${Math.round(ultimo.confianca * 100)}%` : ''}</span>
           ${ultimo.alternativas.length ? `<span style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">Não era? Trocar por: ${ultimo.alternativas.map((a) => `<button type="button" class="chip" style="min-height:34px;font-size:13px;padding:0 10px" data-cl="trocar" data-t="${esc(a)}">${esc(a)}</button>`).join('')}</span>` : ''}${repetir}</div>`
        : `<div class="aviso aviso-rosa" style="margin:0;flex-wrap:wrap;align-items:center"><span>Não reconheci com segurança${ultimo.texto ? ` (parecia “${esc(ultimo.texto)}”)` : ultimo.motivo === 'outro' ? ': não parece um sinal conhecido' : ''}. Repita o sinal ou escreva.</span>
           ${ultimo.alternativas.length ? `<span style="display:flex;gap:6px;flex-wrap:wrap">${ultimo.alternativas.map((a) => `<button type="button" class="chip" style="min-height:34px;font-size:13px;padding:0 10px" data-cl="usar" data-t="${esc(a)}">Usar “${esc(a)}”</button>`).join('')}</span>` : ''}${repetir}</div>`) + fonte;
      return;
    }
    st.innerHTML = `<p class="via" style="margin:0">${opcoes.modo === 'gravar' ? 'Faça o sinal e depois abaixe as mãos (ou fique parada um instante). Cada vez conta como um exemplo.' : 'Faça um sinal por vez. Entre um sinal e outro, abaixe as mãos ou pare um instante.'}${dica ? ' ' + esc(dica) : ''}</p>${fonte}`;
  }

  function desenhar(res) {
    if (canvas.width !== video.videoWidth) { canvas.width = video.videoWidth; canvas.height = video.videoHeight; }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    (res.landmarks || []).forEach((lm) => {
      ctx.strokeStyle = '#FF6B1F'; ctx.lineWidth = 4;
      CONEXOES.forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(lm[a].x * canvas.width, lm[a].y * canvas.height); ctx.lineTo(lm[b].x * canvas.width, lm[b].y * canvas.height); ctx.stroke(); });
      ctx.fillStyle = '#FFFFFF';
      lm.forEach((p) => { ctx.beginPath(); ctx.arc(p.x * canvas.width, p.y * canvas.height, 4, 0, 7); ctx.fill(); });
    });
  }

  async function aoSegmento(seq, brutos) {
    if (opcoes.modo === 'gravar') { opcoes.aoExemplo && opcoes.aoExemplo(seq); return; }
    if (consultando) return; // um sinal por vez enquanto o serviço responde
    consultando = usaServico(); if (consultando) pintarStatus();
    const r = await reconhecer(seq, brutos);
    consultando = false;
    if (!stream) return;
    ultimo = r;
    if (r.ok) opcoes.aoSinal && opcoes.aoSinal(r);
    pintarStatus();
  }

  function laco() {
    if (!rodando) return;
    raf = requestAnimationFrame(laco);
    if (!modelo || video.readyState < 2 || video.currentTime === ultimoTempo) return;
    ultimoTempo = video.currentTime;
    const agora = performance.now();
    let res;
    try { res = modelo.detectForVideo(video, agora); } catch (e) { return; }
    desenhar(res);
    const fora = (res.landmarks || []).some((lm) => lm.some((p) => p.y > 0.97 || p.x < 0.02 || p.x > 0.98));
    if (fora !== borda) { borda = fora; pintarStatus(); }
    const novo = seg.alimentar(agora, res);
    const e2 = novo === 'sem-mao' ? 'pronta' : novo;
    if (e2 !== estado) { estado = e2; pintarStatus(); }
  }

  async function ligar() {
    erro = '';
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }, audio: false });
    } catch (e) { erro = 'Não foi possível abrir a câmera. Verifique a permissão no cadeado da barra de endereço.'; pintarStatus(); return; }
    video.srcObject = stream; video.style.transform = 'scaleX(-1)';
    // A caixa segue a proporção real da câmera: a pessoa vê exatamente o que o reconhecimento vê.
    video.onloadedmetadata = () => { if (video.videoWidth) $s('.camera').style.aspectRatio = `${video.videoWidth}/${video.videoHeight}`; $s('.camera').style.width = `min(100%, ${Math.round(altura * video.videoWidth / video.videoHeight)}px)`; };
    await video.play().catch(() => {});
    estado = 'carregando'; pintarStatus();
    try { modelo = await carregarModelo(); }
    catch (e) { erro = 'Não consegui baixar o modelo de reconhecimento de mãos. Ele precisa de internet na primeira vez. Você pode escrever a mensagem.'; pintarStatus(); return; }
    if (!stream) return;
    estado = 'pronta'; rodando = true; seg.zerar(); pintarStatus(); laco();
  }
  function desligar() {
    rodando = false; cancelAnimationFrame(raf);
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null; video.srcObject = null; estado = 'desligada'; ultimo = null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pintarStatus();
  }

  raiz.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cl]'); if (!b) return;
    const a = b.dataset.cl;
    if (a === 'ligar') ligar().catch((e) => console.error(e));
    if (a === 'desligar') desligar();
    if (a === 'repetir') { ultimo = null; seg.zerar(); opcoes.aoRepetir && opcoes.aoRepetir(); pintarStatus(); }
    if (a === 'trocar' && ultimo) { const antigo = ultimo.texto; ultimo = Object.assign({}, ultimo, { texto: b.dataset.t, alternativas: [], confianca: 1 }); opcoes.aoTrocar && opcoes.aoTrocar(antigo, b.dataset.t); pintarStatus(); }
    if (a === 'usar' && ultimo) { const t = b.dataset.t; ultimo = { ok: true, texto: t, alternativas: [], confianca: 1 }; opcoes.aoSinal && opcoes.aoSinal(ultimo); pintarStatus(); }
  });
  pintarStatus();
  function trocarModo(m) {
    opcoes.modo = m; ultimo = null; seg.zerar();
    raiz.querySelector('[data-capa] span').textContent = m === 'gravar' ? 'Ligue a câmera para gravar os exemplos do sinal.' : 'Ligue a câmera e faça os sinais que você cadastrou. O vídeo não sai do aparelho.';
    pintarStatus();
  }
  return { ligar, desligar, ligada: () => !!stream, destruir: desligar, repintar: pintarStatus, trocarModo };
}

// Junta a palavra reconhecida ao texto que a pessoa está montando.
export function juntarSinal(texto, palavra) {
  const t = texto.trim();
  if (!t) return palavra.charAt(0).toUpperCase() + palavra.slice(1);
  return t + (/[.!?]$/.test(t) ? ' ' + palavra.charAt(0).toUpperCase() + palavra.slice(1) : ' ' + palavra.toLowerCase());
}
export function trocarUltimo(texto, antigo, novo) {
  const i = texto.toLowerCase().lastIndexOf(antigo.toLowerCase());
  if (i < 0) return juntarSinal(texto, novo);
  const original = texto.slice(i, i + antigo.length);
  const n = original[0] === original[0].toUpperCase() ? novo.charAt(0).toUpperCase() + novo.slice(1) : novo.toLowerCase();
  return texto.slice(0, i) + n + texto.slice(i + antigo.length);
}
