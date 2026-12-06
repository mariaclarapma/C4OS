// Chat de acolhimento: perguntas guiadas, evidências, orientação e renda (Defensoria).
import { esc, icone, florMini, toast, hoje, $ } from '../util.js';
import { store } from '../store.js';
import { Q, TIPOS, EXEMPLOS, parseTipos, parsePlats, parseRenda, gatilho, enquadramento, provas, passos, defensoria, temRenda, montarRelatorio } from '../caso.js';
import { ouvir, reconhecimentoDisponivel, mensagemErroVoz } from '../fala.js';
import { ativarVLibras, ajudaAgora, saidaRapida } from '../app.js';
import { ligarLateral } from './lateral.js';
import { cameraLibras, juntarSinal, trocarUltimo } from '../libras/camera-libras.js';

const ACKS = ['Obrigada por me contar.', 'Entendi. Você está indo muito bem.', 'Anotado. Lembre: você pode pular quando quiser.', 'Obrigada. Isso ajuda bastante.'];
const VIA = { libras: 'Enviado no modo Libras · texto revisado por você', texto: 'Enviado por texto', voz: 'Enviado por voz · transcrição revisada', botoes: 'Resposta rápida' };
const ETAPAS = ['Acolhimento', 'Relato', 'Evidências', 'Orientação', 'Relatório'];

export function montar(el) {
  let mid = Date.now();
  let digitando = false, multi = [], rascunho = '', dataR = '', horaR = '';
  let pendente = null, timer = null, vistas = 0;
  let cam = null, escuta = null, ouvindo = false, sinalAtual = null, ligarCamAoAbrir = false;

  el.innerHTML = `<div class="pagina"><section class="principal chat-col" id="chat-col" aria-label="Conversa"></section><aside class="lateral nao-imprimir" id="lat" aria-label="Seu caso"></aside></div>`;
  const col = $('#chat-col', el);
  const lateral = ligarLateral($('#lat', el), () => { pararCamera(); rascunho = ''; multi = []; pintar(); });

  const S = () => store.get();
  const C = () => S().chat;
  const setChat = (patch) => store.set((s) => ({ chat: Object.assign({}, s.chat, patch) }));
  const q = () => Q[Math.min(C().q, Q.length - 1)];
  const mk = (m) => Object.assign({ id: ++mid, kind: 'bot' }, m);

  // ---------- fluxo ----------
  function botDiz(lista, depois) {
    digitando = true; pendente = { lista, depois };
    pintarMsgs(); pintarCompositor();
    timer = setTimeout(aplicarPendente, 750);
  }
  function aplicarPendente() {
    if (!pendente) return;
    const { lista, depois } = pendente; pendente = null; digitando = false;
    setChat({ mensagens: C().mensagens.concat(lista.map(mk)) });
    depois && depois();
    pintarMsgs(); pintarCompositor();
  }
  function userDiz(text, kind = 'user') {
    setChat({ mensagens: C().mensagens.concat([mk({ kind, text, via: VIA[C().modo] })]) });
  }
  function comecar(modo) {
    store.set((s) => ({ criado: s.criado || hoje(), chat: Object.assign({}, s.chat, { fase: 'chat', modo, q: 0, mensagens: [] }) }));
    pintar();
    botDiz([
      { text: 'Oi, eu sou a LIVA. Que bom que você chegou até aqui.' },
      { text: 'Vou fazer algumas perguntas simples, uma de cada vez. Você pode pular, pausar ou sair quando quiser.' },
      { text: Q[0].text, q: true, qn: 1 },
    ]);
  }
  function reacoes(key, v) {
    if (key === 'safe') return v === 'Não estou segura'
      ? [{ text: 'Obrigada por me dizer. Você não está sozinha.' }, { kind: 'ajuda' }, { text: 'Você está em perigo agora ou precisa de ajuda imediata? Se sim, use um dos contatos acima ou o botão “Ajuda agora”. Se puder, vá para um lugar seguro. Eu continuo aqui quando você quiser.', forte: true }]
      : [{ text: 'Que bom. Se algo mudar, o botão “Ajuda agora” fica sempre no topo da tela.' }];
    if (key === 'tipos') {
      const r = [];
      if (v.includes('vazamento') || v.includes('deepfake')) r.push({ text: 'Nada disso é culpa sua. Divulgar imagem íntima sem consentimento, ou uma montagem falsa, pode ser crime.' });
      if (v.includes('sextorsao')) r.push({ text: 'Algo importante: não pague e não envie mais nada. Isso costuma aumentar a chantagem.', forte: true });
      if (v.includes('perseguicao')) r.push({ text: 'Perseguição também é crime. Vamos registrar tudo com calma.' });
      return r.length ? r : [{ text: ACKS[0] }];
    }
    if (key === 'quando') return [{ text: 'Anotado. Datas ajudam a montar a linha do tempo da denúncia.' }];
    if (key === 'plataformas') return [{ text: 'Cada plataforma tem um caminho para pedir a remoção. Mostro no final.' }];
    if (key === 'links') return [{ text: 'Guardei. Dica: se puder, faça um print que mostre o link e a data na tela.' }];
    if (key === 'descricao') return [{ text: 'Obrigada por confiar isso a mim. Sei que não é fácil.' }];
    if (key === 'arquivos') return [{ text: `Guardei ${v} arquivo(s). Cada um ganhou uma impressão digital, um código único que ajuda a provar que não foi alterado.` }];
    if (key === 'renda' || key === 'dependentes') return [{ text: 'Obrigada. Isso fica só com você e serve para eu orientar sobre ajuda jurídica gratuita.' }];
    return [{ text: ACKS[C().q % ACKS.length] }];
  }
  function responder(valor, exibir, antes = []) {
    const key = q().key;
    userDiz(exibir);
    store.set((s) => ({ ans: Object.assign({}, s.ans, { [key]: valor }) }));
    rascunho = ''; multi = [];
    proxima(antes.concat(reacoes(key, valor)));
  }
  function proxima(pre) {
    const nq = C().q + 1;
    setChat({ q: nq });
    if (nq >= Q.length) {
      const fim = [{ text: 'Obrigada pela confiança. Organizei tudo o que você me contou. Veja minhas orientações:' }, { kind: 'orientacao' }];
      if (temRenda(S().ans)) fim.push({ kind: 'defensoria' });
      fim.push({ text: 'Quando quiser, gere seu relatório. Você pode revisar e editar tudo antes de baixar ou mostrar na delegacia.' });
      botDiz(pre.concat(fim), () => setChat({ fase: 'fim' }));
    } else {
      const prox = Q[nq];
      botDiz(pre.concat(prox.intro ? [{ text: prox.intro, forte: true }] : [], [{ text: prox.text, q: true, qn: nq + 1 }]));
    }
  }
  function pular(label) {
    if (digitando || C().fase !== 'chat') return;
    const key = q().key;
    userDiz(label, 'pulo');
    store.set((s) => ({ pulos: Object.assign({}, s.pulos, { [key]: label }) }));
    rascunho = ''; multi = [];
    proxima([{ text: label === 'Prefiro não responder' ? 'Tudo bem. Você não precisa explicar.' : 'Sem problema. Seguimos no seu ritmo.' }]);
  }
  function enviar() {
    const text = rascunho.trim();
    if (!text || digitando) return;
    pararEscuta();
    if (sinalAtual) { sinalAtual = null; pintarCard(); }
    const g = gatilho(text);
    if (g === 'crise') {
      userDiz(text); rascunho = '';
      botDiz([{ kind: 'crise' }, { text: 'Estou aqui com você. Quando quiser, a gente continua.' }]);
      return;
    }
    // Outros gatilhos (RN04): mostra a ajuda e guarda a resposta, sem travar a conversa
    const ajuda = g ? [{ kind: 'ajuda' }, { text: 'Sua segurança vem primeiro. Se puder, procure ajuda agora. Se quiser, eu sigo com você.', forte: true }] : [];
    if (C().fase === 'fim') {
      userDiz(text); rascunho = '';
      store.set((s) => ({ extra: s.extra.concat([text]), relatorio: s.relatorio ? Object.assign({}, s.relatorio, { complemento: (s.relatorio.complemento ? s.relatorio.complemento + '\n' : '') + text }) : null }));
      botDiz(ajuda.concat([{ text: 'Acrescentei isso ao seu relatório.' }]));
      return;
    }
    const key = q().key, low = text.toLowerCase();
    let v = text;
    if (key === 'tipos') v = parseTipos(text);
    if (key === 'plataformas') v = parsePlats(text);
    if (key === 'safe') v = /(não|nao) estou segura|perigo|medo/.test(low) ? 'Não estou segura' : 'Sim, estou segura';
    if (key === 'arquivos') v = S().arquivos.length;
    if (key === 'renda') v = parseRenda(text);
    if (key === 'vulnerab') v = [text];
    responder(v, text, ajuda);
  }

  // ---------- arquivos ----------
  function aoArquivos(input) {
    const lista = Array.from(input.files || []);
    if (!lista.length) return;
    const novos = lista.map((f) => ({ fid: 'f' + ++mid, nome: f.name, tamanho: f.size, tipo: f.type || 'arquivo', modificado: new Date(f.lastModified).toLocaleString('pt-BR'), hash: 'calculando…' }));
    store.set((s) => ({ arquivos: s.arquivos.concat(novos) }));
    lista.forEach((f, i) => {
      const id = novos[i].fid;
      const set = (hash) => store.set((s) => ({ arquivos: s.arquivos.map((x) => (x.fid === id ? Object.assign({}, x, { hash }) : x)) }));
      if (!(window.crypto && crypto.subtle && f.arrayBuffer)) return set('indisponível neste navegador');
      f.arrayBuffer().then((b) => crypto.subtle.digest('SHA-256', b)).then((h) => set(Array.from(new Uint8Array(h)).map((x) => x.toString(16).padStart(2, '0')).join(''))).catch(() => set('indisponível'));
    });
    input.value = '';
    if (C().fase === 'fim') botDiz([{ text: `Recebi ${lista.length} arquivo(s) a mais. Já estão no seu relatório.` }]);
    else pintarCompositor();
  }

  // ---------- câmera e microfone ----------
  // Câmera com reconhecimento de Libras (sinais cadastrados em "Meus sinais").
  function pararCamera() { if (cam) { cam.destruir(); cam = null; } const h = $('#cam-host', col); if (h) { h.innerHTML = ''; h.hidden = true; } }
  function mostrarCamera(mostrar) {
    const h = $('#cam-host', col); if (!h) return;
    h.hidden = !mostrar;
    if (!mostrar) { if (sinalAtual) { sinalAtual = null; pintarCard(); } return; }
    if (!cam) {
      cam = cameraLibras(h, {
        modo: 'reconhecer', altura: innerHeight < 800 ? 170 : 220, dica: 'Mostre do rosto até a cintura: o sinal de MEDO é feito na frente do peito.',
        aoSinal: (r) => { rascunho = juntarSinal(rascunho, r.texto); sinalAtual = r; atualizarRascunho(); pintarCard(); },
        aoTrocar: (antigo, novo) => { rascunho = trocarUltimo(rascunho, antigo, novo); if (sinalAtual) sinalAtual = Object.assign({}, sinalAtual, { texto: novo }); atualizarRascunho(); pintarCard(); },
        aoRepetir: () => repetirSinal(),
      });
    }
    if (ligarCamAoAbrir && !cam.ligada()) { ligarCamAoAbrir = false; cam.ligar().catch((e) => console.error(e)); }
  }
  function atualizarRascunho() { const t = $('#rascunho', col); if (t) { t.value = rascunho; ajustarAltura(t); } }
  // Cartão em destaque com o que a câmera reconheceu: confirmar e enviar, editar ou repetir.
  function pintarCard() {
    const box = $('#sinal-card', col); if (!box) return;
    if (!sinalAtual) { box.innerHTML = ''; return; }
    const c = sinalAtual.confianca;
    box.innerHTML = `<div class="sinal-card">
      <p class="eyebrow" style="margin:0">Sinal reconhecido · confira antes de enviar</p>
      <p class="display sinal-frase">${esc(sinalAtual.texto)}</p>
      ${c != null ? `<div class="confianca" aria-label="Confiança do reconhecimento: ${Math.round(c * 100)}%"><span style="width:${Math.round(c * 100)}%"></span></div><p class="via" style="margin:0">Confiança: ${Math.round(c * 100)}%${c < 0.5 ? ' · baixa, confira com atenção' : ''}</p>` : ''}
      <div class="controles">
        <button type="button" class="btn btn-laranja" data-acao="enviar-sinal">${icone('check', { size: 16 })} Confirmar e enviar</button>
        <button type="button" class="btn btn-contorno" data-acao="editar-sinal">${icone('editar', { size: 16 })} Editar</button>
        <button type="button" class="btn btn-contorno" data-acao="repetir-sinal">${icone('repetir', { size: 16 })} Repetir o sinal</button>
      </div></div>`;
    box.scrollIntoView({ block: 'nearest' });
  }
  function repetirSinal() {
    if (sinalAtual) {
      const i = rascunho.toLowerCase().lastIndexOf(sinalAtual.texto.toLowerCase());
      if (i >= 0) rascunho = (rascunho.slice(0, i) + rascunho.slice(i + sinalAtual.texto.length)).trim();
    }
    sinalAtual = null; atualizarRascunho(); pintarCard();
  }
  function pararEscuta() { if (escuta) { escuta.parar(); escuta = null; } ouvindo = false; }
  async function alternarMic() {
    if (ouvindo) { pararEscuta(); pintarCompositor(); return; }
    const base = rascunho ? rascunho + ' ' : '';
    ouvindo = true; pintarCompositor();
    escuta = await ouvir({
      aoParcial: (fin, parc) => { rascunho = base + fin + (parc ? ' ' + parc : ''); const t = $('#rascunho', col); if (t) { t.value = rascunho; ajustarAltura(t); } },
      aoFim: () => { ouvindo = false; escuta = null; pintarCompositor(); },
      aoErro: (c) => { ouvindo = false; escuta = null; if (c !== 'aborted') toast(mensagemErroVoz(c)); pintarCompositor(); },
    });
    if (!escuta) { ouvindo = false; pintarCompositor(); }
  }

  // ---------- desenho ----------
  function pintar() {
    const c = C();
    if (cam) { cam.destruir(); cam = null; }
    if (c.fase === 'inicio') { col.innerHTML = htmlInicio(); return; }
    vistas = c.mensagens.length;
    col.innerHTML = `
      <div class="chat-head nao-imprimir">
        <ol class="etapas" id="etapas" aria-label="Etapas"></ol>
        <button type="button" class="btn btn-contorno btn-sm" data-acao="pausa">Quero uma pausa</button>
      </div>
      <div class="msgs" id="msgs" role="log" aria-live="polite" aria-label="Mensagens"></div>
      <div class="compositor nao-imprimir">
        <div class="comp-extras"><div id="comp"></div><div id="sinal-card" aria-live="polite"></div><div id="cam-host" class="cam-chat" hidden></div></div>
        <div class="comp-entrada" id="entrada"></div>
      </div>`;
    pintarMsgs(); pintarCompositor();
  }

  function pintarEtapas() {
    const ol = $('#etapas', col); if (!ol) return;
    const c = C(), k = q().key;
    const idx = c.fase === 'fim' ? 3 : c.q === 0 ? 0 : ['tipos', 'descricao'].includes(k) || c.q === 1 ? 1 : ['renda', 'dependentes', 'vulnerab'].includes(k) ? 3 : 2;
    ol.innerHTML = ETAPAS.map((t, i) => `<li class="${i === idx ? 'atual' : i < idx ? 'feita' : ''}" ${i === idx ? 'aria-current="step"' : ''}><span>${i + 1}</span>${t}</li>`).join('');
  }

  function htmlInicio() {
    const botao = (modo, bg, fg, ic, icCor, t, d, dCor, extra = '') => `<button type="button" data-acao="comecar" data-modo="${modo}" class="btn" style="text-align:left;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:10px;padding:22px;min-height:180px;border-radius:26px;background:${bg};color:${fg};${extra}">
      ${icone(ic, { size: 40, stroke: icCor })}<span class="display" style="font-size:24px">${t}</span><span style="font-size:15px;line-height:1.4;font-weight:500;color:${dCor}">${d}</span></button>`;
    return `<div style="flex:1;overflow:auto;padding:clamp(24px,4vw,56px);position:relative">
      <div aria-hidden="true" class="deco circulo" style="right:-70px;top:-70px;width:240px;height:240px;background:var(--laranja)"></div>
      <div aria-hidden="true" class="deco meia-lua" style="right:120px;top:40px;width:90px;height:45px;background:var(--magenta)"></div>
      <div style="position:relative;max-width:760px">
        <p class="eyebrow">Chat de acolhimento</p>
        <h1 class="display" style="margin:10px 0 0;font-size:clamp(36px,4.6vw,60px);line-height:1;letter-spacing:-1.5px;color:var(--roxo)">Oi, eu sou a LIVA.<br>Como você prefere conversar?</h1>
        <p style="margin:16px 0 0;font-size:18px;line-height:1.5;color:var(--texto-2);max-width:600px">Você pode trocar a forma de conversa a qualquer momento. Não existe jeito certo de contar.</p>
      </div>
      <div style="position:relative;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-top:32px">
        ${botao('libras', 'var(--roxo)', '#fff', 'mao', '#FF6B1F', 'Comunicar em Libras', 'Faça o sinal para a câmera e a LIVA escreve em português para você conferir. Também dá para escrever ou usar botões.', 'var(--lilas)')}
        ${botao('texto', 'var(--laranja)', 'var(--roxo)', 'chat', 'currentColor', 'Texto', 'Escreva do seu jeito, com calma.', 'var(--roxo)')}
        ${botao('voz', 'var(--magenta-texto)', '#fff', 'mic', 'currentColor', 'Voz', 'Fale e confira a transcrição antes de enviar.', '#fff')}
        ${botao('botoes', '#fff', 'var(--roxo)', 'grade', '#D62A7A', 'Botões simples', 'Responda tocando em opções prontas.', 'var(--texto-2)', 'border:2px solid var(--roxo);')}
      </div>
      <div style="position:relative;display:flex;flex-wrap:wrap;gap:12px;margin-top:28px">
        <p class="aviso aviso-info" style="flex:1 1 280px;margin:0;font-size:15px">${icone('cadeado', { size: 22, stroke: '#2A0F45' })}<span>Tudo fica guardado só neste aparelho. Nada é enviado sem a sua aprovação.</span></p>
        <p class="aviso aviso-info" style="flex:1 1 280px;margin:0;font-size:15px">${icone('info', { size: 22, stroke: '#2A0F45' })}<span>A LIVA orienta e organiza. Ela não substitui advogada, Defensoria Pública nem polícia.</span></p>
      </div></div>`;
  }

  function htmlMsg(m, nova) {
    const entra = nova ? ' entra' : '';
    const a = S().ans;
    if (m.kind === 'bot') return `<div class="msg-bot${entra}"><span class="avatar" aria-hidden="true">${florMini}</span>
      <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-start">
        ${m.q ? `<span class="eyebrow" style="font-size:12px">Pergunta ${m.qn} de ${Q.length}</span>` : ''}
        <p class="bolha ${m.q ? 'pergunta' : m.forte ? 'forte' : ''}">${esc(m.text)}</p>
        <button type="button" class="ver-libras" data-acao="libras">${icone('mao', { size: 14 })} Ver em Libras</button>
      </div></div>`;
    if (m.kind === 'user') return `<div class="msg-user${entra}"><p>${esc(m.text)}</p><span class="via">${esc(m.via || '')}</span></div>`;
    if (m.kind === 'pulo') return `<p class="msg-pulo${entra}">${esc(m.text)}</p>`;
    if (m.kind === 'ajuda') return `<div class="bloco-recuo card-roxo${entra}"><p class="display" style="margin:0;font-size:22px">Ajuda sem precisar ligar</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-top:14px">
        <div style="padding:14px;border-radius:16px;background:var(--laranja);color:var(--roxo)"><p style="margin:0;font-weight:800;font-size:20px">Ligue 180</p><p style="margin:4px 0 0;font-size:14px;line-height:1.4">Também atende por WhatsApp: (61) 9610-0180</p></div>
        <div style="padding:14px;border-radius:16px;background:rgba(255,255,255,.12)"><p style="margin:0;font-weight:800;font-size:20px">190</p><p style="margin:4px 0 0;font-size:14px;line-height:1.4;color:var(--lilas)">Perigo imediato. Peça para alguém ligar por você, se precisar.</p></div>
        <div style="padding:14px;border-radius:16px;background:rgba(255,255,255,.12)"><p style="margin:0;font-weight:800;font-size:20px">SaferNet</p><p style="margin:4px 0 0;font-size:14px;line-height:1.4;color:var(--lilas)">Atendimento online sobre crimes na internet.</p></div>
      </div></div>`;
    if (m.kind === 'crise') return `<div class="bloco-recuo${entra}" style="padding:20px;border-radius:24px;background:var(--magenta-texto);color:#fff">
      <p class="display" style="margin:0;font-size:22px">Você importa. Há pessoas prontas para ouvir você agora.</p>
      <p style="margin:8px 0 0;font-size:16px;line-height:1.5">CVV, 188: atende também por chat em cvv.org.br, a qualquer hora. Ligue 180 pelo WhatsApp (61) 9610-0180.</p></div>`;
    if (m.kind === 'orientacao') return `<div class="bloco-recuo${entra}" style="display:flex;flex-direction:column;gap:12px">
      <div class="card-roxo"><p style="margin:0;font-size:13px;font-weight:800;letter-spacing:.8px;text-transform:uppercase;color:var(--laranja-texto)">O que diz a lei</p>
        <p class="display" style="margin:6px 0 0;font-size:24px;line-height:1.15">O que aconteceu com você pode ser crime. E a culpa não é sua.</p>
        <ul style="margin:12px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:6px;font-size:16px;line-height:1.45;color:#F1EAF6">${enquadramento(a).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        <p style="margin:10px 0 0;font-size:13px;color:var(--lilas-2)">Isto é uma orientação. Quem define o crime é a autoridade.</p></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px">
        <div style="padding:20px;border-radius:24px;background:var(--laranja-claro)"><p class="display" style="margin:0;font-size:20px;color:var(--roxo)">Preserve as provas</p>
          <ul style="margin:10px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:6px;font-size:15px;line-height:1.45">${provas(a).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div style="padding:20px;border-radius:24px;background:var(--rosa-claro)"><p class="display" style="margin:0;font-size:20px;color:var(--roxo)">Próximos passos</p>
          <ol style="margin:10px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:6px;font-size:15px;line-height:1.45">${passos(a).map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
      </div></div>`;
    if (m.kind === 'defensoria') {
      const d = defensoria(a);
      return `<div class="bloco-recuo${entra}" style="position:relative;overflow:hidden;padding:22px;border-radius:24px;background:#fff;border:3px solid var(--magenta-texto)">
        <div aria-hidden="true" class="deco circulo" style="right:-36px;top:-36px;width:110px;height:110px;background:var(--rosa-claro)"></div>
        <p class="eyebrow" style="position:relative">Atendimento jurídico gratuito</p>
        <p class="display" style="position:relative;margin:6px 0 0;font-size:24px;line-height:1.15;color:var(--roxo)">${esc(d.titulo)}</p>
        <ul style="position:relative;margin:12px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:8px;font-size:16px;line-height:1.45">${d.itens.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        <a href="#/ajuda-perto?tipo=DEFENSORIA" class="btn btn-magenta" style="position:relative;margin-top:14px">${icone('pino', { size: 18 })} Ver Defensorias perto de mim</a>
      </div>`;
    }
    return '';
  }

  function pintarMsgs() {
    const box = $('#msgs', col); if (!box) return;
    const ms = C().mensagens;
    box.innerHTML = ms.map((m, i) => htmlMsg(m, i >= vistas)).join('') + (digitando ? `<div class="msg-bot" aria-label="LIVA está escrevendo"><span class="avatar" aria-hidden="true"></span><span class="digitando bolha" style="display:flex;gap:5px"><span style="background:var(--roxo)"></span><span style="background:var(--magenta)"></span><span style="background:var(--laranja)"></span></span></div>` : '');
    vistas = ms.length;
    box.scrollTop = box.scrollHeight;
    pintarEtapas();
  }

  function pintarCompositor() {
    const box = $('#comp', col); if (!box) return;
    const lista = $('#msgs', col);
    const noFim = !lista || lista.scrollHeight - lista.scrollTop - lista.clientHeight < 80;
    const c = C(), fase = c.fase, modo = c.modo, pergunta = q();
    const pronta = fase === 'chat' && !digitando;
    const fim = fase === 'fim' && !digitando;
    const entradas = pronta || fim;
    let h = '';

    if (pronta && (pergunta.type === 'chips' || pergunta.type === 'multi')) {
      h += `<div style="display:flex;flex-wrap:wrap;gap:8px" role="group" aria-label="Respostas rápidas">${pergunta.options.map((o, i) => `<button type="button" class="chip" data-acao="chip" data-i="${i}" aria-pressed="${multi.includes(i)}">${esc(o)}</button>`).join('')}
        ${pergunta.type === 'multi' ? `<button type="button" class="btn btn-roxo" data-acao="confirmar-multi" ${multi.length ? '' : 'disabled'}>Confirmar (${multi.length})</button>` : ''}</div>`;
    }
    if (pronta && pergunta.type === 'date') {
      h += `<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end">
        <label class="rotulo">Data<input type="date" id="data-r" class="campo" style="min-height:44px;width:auto" value="${esc(dataR)}"></label>
        <label class="rotulo">Horário (se lembrar)<input type="time" id="hora-r" class="campo" style="min-height:44px;width:auto" value="${esc(horaR)}"></label>
        <button type="button" class="btn btn-roxo" data-acao="confirmar-data">Confirmar data</button>
        <button type="button" class="btn btn-contorno" data-acao="sem-data">Não lembro a data exata</button></div>`;
    }
    if (pronta && pergunta.type === 'files') {
      const n = S().arquivos.length;
      h += `<div style="display:flex;flex-direction:column;gap:10px">
        <label for="arq" class="btn" style="justify-content:flex-start;gap:14px;padding:16px;border-radius:20px;border:2px dashed var(--magenta);background:var(--rosa-suave);min-height:80px;text-align:left">
          <span style="width:48px;height:48px;border-radius:50%;background:var(--magenta);display:flex;align-items:center;justify-content:center;flex:none">${icone('subir', { size: 24, stroke: '#fff', width: 2.2 })}</span>
          <span><strong style="display:block;font-size:16px;color:var(--roxo)">Escolher prints, vídeos ou arquivos</strong><span style="font-size:14px;color:var(--texto-3);font-weight:500">Não mostramos as imagens na tela, para proteger você.</span></span></label>
        <input id="arq" type="file" multiple class="file-input" data-acao="arquivos">
        ${n ? `<p class="aviso aviso-verde" style="margin:0">${icone('check', { size: 18 })} ${n} arquivo(s) guardado(s) neste aparelho.</p>` : ''}
        <div style="display:flex;flex-wrap:wrap;gap:8px">
          <button type="button" class="btn btn-roxo" data-acao="confirmar-arquivos" ${n ? '' : 'disabled'}>Pronto, enviei ${n} arquivo(s)</button>
          <button type="button" class="btn btn-contorno" data-acao="sem-arquivos">Ainda não tenho</button></div></div>`;
    }
    if (fim) {
      h += `<div style="display:flex;flex-wrap:wrap;gap:10px">
        <button type="button" class="btn btn-lg btn-laranja" data-acao="relatorio">${icone('doc', { size: 20, width: 2.2 })} Gerar meu relatório</button>
        <label for="arq2" class="btn btn-contorno btn-lg" style="font-weight:700">Enviar mais evidências</label>
        <input id="arq2" type="file" multiple class="file-input" data-acao="arquivos">
        <a href="#/ajuda-perto" class="btn btn-contorno btn-lg" style="font-weight:700">${icone('pino', { size: 18 })} Ajuda perto de mim</a></div>`;
    }

    // abas de modo + pular
    h += `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;justify-content:space-between">
      <div class="abas-modo" role="group" aria-label="Forma de conversa">
        ${[['libras', 'Libras'], ['texto', 'Texto'], ['voz', 'Voz'], ['botoes', 'Botões']].map(([m, t]) => `<button type="button" data-acao="modo" data-modo="${m}" aria-pressed="${modo === m}">${t}</button>`).join('')}
      </div>
      <div style="display:flex;gap:4px;flex-wrap:wrap">
        ${entradas && modo !== 'botoes' ? `<button type="button" class="btn-link" data-acao="exemplo" title="Preenche um texto de exemplo, para apresentações">Preencher exemplo (demonstração)</button>` : ''}
        ${pronta ? `<button type="button" class="btn-link" data-acao="pular">Pular pergunta</button><button type="button" class="btn-link" data-acao="prefiro-nao">Prefiro não responder</button>` : ''}
      </div></div>`;

    if (entradas && modo === 'libras') {
      h += `<p class="via" style="margin:0">${icone('mao', { size: 14 })} A câmera reconhece os sinais do vocabulário da LIVA e os de <a href="#/sinais">Meus sinais</a>. Confira e corrija antes de enviar.</p>`;
    }
    if (entradas && modo === 'voz' && !reconhecimentoDisponivel()) {
      h += `<p class="aviso aviso-rosa" style="margin:0">Este navegador não reconhece fala. Use o Chrome ou o Edge, ou escreva.</p>`;
    }
    if (pronta && modo === 'botoes' && pergunta.type === 'text') {
      h += `<p class="aviso aviso-info" style="margin:0">Esta pergunta pede uma resposta livre. Troque para Texto, Libras ou Voz, ou toque em “Pular pergunta”.</p>`;
    }
    box.innerHTML = h;
    mostrarCamera(entradas && modo === 'libras');
    pintarEntrada(entradas, fim, modo, pergunta);
    if (lista && noFim) lista.scrollTop = lista.scrollHeight;
  }

  // Linha de digitação: fica sempre visível no rodapé do chat.
  function pintarEntrada(entradas, fim, modo, pergunta) {
    const box = $('#entrada', col); if (!box) return;
    const foco = document.activeElement && document.activeElement.id === 'rascunho';
    box.hidden = !entradas || modo === 'botoes';
    if (box.hidden) { box.innerHTML = ''; return; }
    const ph = modo === 'voz' ? 'Toque no microfone e fale. Confira o texto aqui.'
      : modo === 'libras' ? 'Os sinais reconhecidos aparecem aqui. Você pode escrever e corrigir.'
      : fim ? 'Quer acrescentar algo? Escreva aqui.' : pergunta.ph || 'Escreva sua resposta, ou use as opções acima.';
    const temSR = reconhecimentoDisponivel();
    box.innerHTML = `${modo === 'voz' ? `<button type="button" data-acao="mic" class="btn-redondo ${ouvindo ? 'ouvindo' : ''}" aria-pressed="${ouvindo}" ${temSR ? '' : 'disabled'} aria-label="${ouvindo ? 'Parar de ouvir' : 'Começar a falar'}" style="background:${ouvindo ? 'var(--magenta-texto)' : 'var(--roxo)'};color:#fff">${icone('mic', { size: 24 })}</button>` : ''}
      <label for="rascunho" class="sr-only">${modo === 'voz' ? 'Transcrição da sua voz' : 'Sua mensagem'}</label>
      <textarea id="rascunho" class="campo" rows="1" placeholder="${esc(ph)}">${esc(rascunho)}</textarea>
      ${modo === 'libras' ? `<button type="button" class="btn-redondo" data-acao="limpar" aria-label="Apagar texto" style="background:var(--cinza-2);color:var(--roxo)">${icone('lixo', { size: 20 })}</button>` : ''}
      <button type="button" class="btn-redondo" data-acao="enviar" aria-label="Enviar mensagem" style="background:var(--laranja);color:var(--roxo)">${icone('enviar', { size: 22, width: 2.4 })}</button>`;
    const t = $('#rascunho', box);
    ajustarAltura(t);
    if (foco) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); }
  }
  function ajustarAltura(t) { if (!t) return; t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight + 4, 160) + 'px'; }

  // ---------- eventos ----------
  col.addEventListener('input', (e) => {
    if (e.target.id === 'rascunho') { rascunho = e.target.value; ajustarAltura(e.target); }
    if (e.target.id === 'data-r') dataR = e.target.value;
    if (e.target.id === 'hora-r') horaR = e.target.value;
  });
  col.addEventListener('keydown', (e) => {
    if (e.target.id === 'rascunho' && e.key === 'Enter' && !e.shiftKey && !e.isComposing && window.matchMedia('(pointer:fine)').matches) { e.preventDefault(); enviar(); }
  });
  col.addEventListener('change', (e) => { if (e.target.dataset.acao === 'arquivos') aoArquivos(e.target); });
  col.addEventListener('click', (e) => {
    const b = e.target.closest('[data-acao]'); if (!b || b.tagName === 'INPUT') return;
    const a = b.dataset.acao, perg = q();
    if (a === 'comecar') { ligarCamAoAbrir = b.dataset.modo === 'libras'; comecar(b.dataset.modo); }
    if (a === 'enviar-sinal') enviar();
    if (a === 'editar-sinal') { const t = $('#rascunho', col); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }
    if (a === 'repetir-sinal') repetirSinal();
    if (a === 'pausa') pausa();
    if (a === 'modo') { ligarCamAoAbrir = b.dataset.modo === 'libras'; pararEscuta(); if (b.dataset.modo !== 'libras') pararCamera(); setChat({ modo: b.dataset.modo }); pintarCompositor(); if (b.dataset.modo === 'libras') ativarVLibras().catch((e) => console.error(e)); }
    if (a === 'chip') {
      const i = +b.dataset.i;
      if (perg.type === 'chips') return responder(perg.options[i], perg.options[i]);
      multi = multi.includes(i) ? multi.filter((x) => x !== i) : multi.concat([i]);
      pintarCompositor();
    }
    if (a === 'confirmar-multi' && multi.length) {
      const labels = multi.map((i) => perg.options[i]);
      responder(perg.key === 'tipos' ? multi.map((i) => TIPOS[i].id) : labels, labels.join(' · '));
    }
    if (a === 'confirmar-data') {
      if (!dataR) { toast('Escolha uma data, ou toque em “Não lembro a data exata”.'); return; }
      const [y, mo, d] = dataR.split('-');
      const label = `${d}/${mo}/${y}` + (horaR ? ` às ${horaR}` : '');
      dataR = ''; horaR = '';
      responder(label, label);
    }
    if (a === 'sem-data') responder('Data aproximada, não lembra exatamente', 'Não lembro a data exata');
    if (a === 'confirmar-arquivos') { const n = S().arquivos.length; if (n) responder(n, `Enviei ${n} arquivo(s)`); }
    if (a === 'sem-arquivos') pular('Ainda não tenho arquivos');
    if (a === 'pular') pular('Pulei esta pergunta');
    if (a === 'prefiro-nao') pular('Prefiro não responder');
    if (a === 'enviar') enviar();
    if (a === 'limpar') { rascunho = ''; pintarCompositor(); }
    if (a === 'exemplo') { rascunho = EXEMPLOS[C().fase === 'fim' ? 'fim' : perg.key] || ''; const t = $('#rascunho', col); if (t) { t.value = rascunho; t.focus(); } }
    if (a === 'mic') alternarMic().catch((e) => console.error(e));
    if (a === 'libras') ativarVLibras().catch((e) => console.error(e));
    if (a === 'relatorio') { store.set((s) => ({ relatorio: s.relatorio || montarRelatorio(s) })); location.hash = '#/relatorio'; }
  });

  function pausa() {
    const ov = document.createElement('div');
    ov.className = 'modal-fundo';
    ov.style.background = 'var(--roxo)';
    ov.innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="pausa-t" style="position:relative;max-width:560px;text-align:center;color:#fff">
      <div aria-hidden="true" class="deco circulo" style="position:fixed;left:-100px;top:-100px;width:320px;height:320px;background:var(--laranja)"></div>
      <div aria-hidden="true" class="deco meia-lua" style="position:fixed;right:-60px;bottom:0;width:260px;height:130px;background:var(--magenta)"></div>
      <h2 id="pausa-t" class="display" style="position:relative;margin:0;font-size:clamp(36px,5vw,56px);line-height:1">Tudo bem fazer uma pausa.</h2>
      <p style="position:relative;margin:18px 0 0;font-size:19px;line-height:1.55;color:var(--lilas)">O que você já contou está guardado neste aparelho. Respire. Quando quiser, continue de onde parou.</p>
      <div style="position:relative;display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:28px">
        <button type="button" class="btn btn-lg btn-laranja" data-p="voltar">Continuar conversa</button>
        <button type="button" class="btn btn-lg btn-contorno-claro" data-p="ajuda">Ver contatos de ajuda</button>
        <button type="button" class="btn btn-lg" style="background:#fff;color:var(--roxo)" data-p="sair">Sair da LIVA</button>
      </div></div>`;
    const fechar = () => { ov.remove(); document.removeEventListener('keydown', tecla, true); };
    const tecla = (e) => { if (e.key === 'Escape') { e.stopPropagation(); fechar(); } };
    ov.addEventListener('click', (e) => {
      const p = e.target.closest('[data-p]'); if (!p) return;
      fechar();
      if (p.dataset.p === 'ajuda') ajudaAgora();
      if (p.dataset.p === 'sair') saidaRapida();
    });
    document.addEventListener('keydown', tecla, true);
    document.body.appendChild(ov);
    ov.querySelector('[data-p]').focus();
  }

  pintar();
  if (C().fase === 'chat' && !C().mensagens.length) comecar(C().modo);

  return () => {
    clearTimeout(timer);
    if (pendente) { const { lista, depois } = pendente; pendente = null; setChat({ mensagens: C().mensagens.concat(lista.map(mk)) }); depois && depois(); }
    pararCamera(); pararEscuta(); lateral.desligar();
  };
}
