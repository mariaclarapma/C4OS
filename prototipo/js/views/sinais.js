// "Meus sinais": ensinar e testar os sinais de Libras que a câmera reconhece.
import { esc, icone, toast, dialogo, $ } from '../util.js';
import { lerConfig, salvarConfig, usaServico, chamarServico } from '../libras/reconhecedor.js';
import { lerVocabulario, salvarVocabulario, validarVocabulario, RIGOR } from '../libras/maos.js';
import { cameraLibras, juntarSinal, trocarUltimo } from '../libras/camera-libras.js';

const SUGESTOES = ['Sim', 'Não', 'Obrigada', 'Ajuda', 'Polícia', 'Denúncia', 'Foto', 'Internet', 'Celular', 'Medo', 'Ex-namorado', 'Ameaça', 'Dinheiro', 'Hoje', 'Ontem', 'Eu', 'Você', 'Quero', 'Preciso', 'Intérprete'];
const POR_SINAL = 3;

export function montar(el) {
  let aba = 'ensinar', gravando = null, teste = '';

  el.innerHTML = `<div style="max-width:1360px;margin:0 auto;padding:20px;display:flex;flex-direction:column;gap:16px">
    <section class="card" style="position:relative;overflow:hidden">
      <div aria-hidden="true" class="deco circulo" style="right:-60px;top:-60px;width:200px;height:200px;background:var(--roxo)"></div>
      <div aria-hidden="true" class="deco meia-lua" style="right:170px;top:0;width:90px;height:45px;background:var(--laranja);transform:rotate(180deg)"></div>
      <div style="position:relative;max-width:800px">
        <p class="eyebrow">Libras pela câmera</p>
        <h1 class="display" style="margin:6px 0 0;font-size:clamp(32px,4.2vw,54px);line-height:1;color:var(--roxo)">Meus sinais</h1>
        <p style="margin:12px 0 0;font-size:17px;line-height:1.5;color:var(--texto-2)">A câmera reconhece os sinais que você ensinar aqui e escreve a palavra em português. Grave cada sinal 3 vezes. O reconhecimento roda no seu aparelho: o vídeo não é enviado nem guardado, só os pontos das mãos.</p>
      </div>
      <details style="position:relative;margin-top:14px">
        <summary style="cursor:pointer;font-weight:800;color:var(--roxo);min-height:44px;display:flex;align-items:center">O que este reconhecimento faz e o que não faz</summary>
        <ul style="margin:6px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:6px;font-size:15px;line-height:1.5">
          <li><strong>Faz:</strong> reconhece sinais isolados que foram cadastrados, um de cada vez, usando a forma, a posição e o movimento das mãos.</li>
          <li><strong>Não faz:</strong> traduzir qualquer frase em Libras. Ele não conhece sinais que não foram gravados, nem expressões faciais e gramática da Libras.</li>
          <li>Funciona melhor com boa luz, as mãos inteiras na imagem e a mesma pessoa que gravou os exemplos.</li>
          <li>Sempre confira e corrija o texto antes de enviar.</li>
        </ul>
      </details>
    </section>

    <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start">
      <section class="card" style="flex:999 1 520px;min-width:0;display:flex;flex-direction:column;gap:14px" aria-label="Câmera">
        <div class="abas-modo" role="group" aria-label="Modo" style="align-self:flex-start">
          <button type="button" data-s="aba" data-x="ensinar" aria-pressed="true">Ensinar um sinal</button>
          <button type="button" data-s="aba" data-x="testar" aria-pressed="false">Testar reconhecimento</button>
        </div>
        <div id="painel-aba"></div>
        <div id="cam"></div>
      </section>

      <aside class="card" style="flex:1 1 320px;min-width:0;display:flex;flex-direction:column;gap:12px" aria-labelledby="voc-t">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <h2 id="voc-t" class="display" style="margin:0;font-size:24px;color:var(--roxo)">Vocabulário</h2>
          <span class="pill" id="voc-n" style="background:var(--laranja-claro);color:var(--roxo)"></span>
        </div>
        <ul id="voc" class="caso-lista" style="margin:0"></ul>
        <label class="rotulo">Rigor do reconhecimento
          <select id="rigor" class="campo" style="min-height:44px">
            <option value="baixo">Baixo: aceita sinais mais diferentes (mais erros)</option>
            <option value="medio">Médio</option>
            <option value="alto">Alto: só aceita sinais muito parecidos</option>
          </select></label>
        <div class="controles">
          <button type="button" class="btn btn-sm btn-contorno" data-s="exportar">${icone('baixar', { size: 14 })} Exportar</button>
          <label for="importar" class="btn btn-sm btn-contorno">${icone('subir', { size: 14 })} Importar</label>
          <input id="importar" type="file" accept="application/json,.json" class="file-input">
        </div>
        <p class="via" style="margin:0">Exporte para levar o vocabulário a outro aparelho, por exemplo o celular da apresentação.</p>
        <p class="via" style="margin:0">Equipe: o vocabulário que vem com a LIVA é gravado na <a href="#/equipe-sinais">área da equipe</a>.</p>
      </aside>
    </div>

    <section class="card" aria-labelledby="serv-t" style="display:flex;flex-direction:column;gap:12px">
      <div>
        <h2 id="serv-t" class="display" style="margin:0;font-size:24px;color:var(--roxo)">Serviço de reconhecimento</h2>
        <p style="margin:6px 0 0;font-size:15px;line-height:1.5;color:var(--texto-2);max-width:860px">Sem cadastrar sinais: ligue aqui um serviço externo que reconheça Libras, como o Sinaliza AI quando liberar acesso, ou um servidor da equipe. A LIVA envia só os pontos das mãos (formato <code>liva-maos-v1</code>, descrito no README), nunca o vídeo. <strong>Nenhum serviço vem configurado.</strong></p>
      </div>
      <div class="abas-modo" role="group" aria-label="Quem reconhece os sinais" style="align-self:flex-start">
        <button type="button" data-s="tipo" data-x="local">Meus sinais (no aparelho)</button>
        <button type="button" data-s="tipo" data-x="servico">Serviço externo</button>
      </div>
      <form id="form-serv" style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end">
        <label class="rotulo" style="flex:1 1 180px">Nome do serviço<input id="serv-nome" class="campo" style="min-height:44px" maxlength="40" placeholder="Ex.: Sinaliza AI" autocomplete="off"></label>
        <label class="rotulo" style="flex:3 1 320px">Endereço (URL) do reconhecimento<input id="serv-url" class="campo" style="min-height:44px" type="url" placeholder="https://… (fornecido pelo serviço)" autocomplete="off"></label>
        <label class="rotulo" style="flex:2 1 220px">Chave de acesso (se houver)<input id="serv-chave" class="campo" style="min-height:44px" type="password" autocomplete="off"></label>
        <div class="controles"><button type="submit" class="btn btn-roxo">Salvar e usar</button><button type="button" class="btn btn-contorno" data-s="testar-serv">Testar conexão</button></div>
      </form>
      <div id="serv-status" aria-live="polite"></div>
    </section>
    <div hidden>
    </div>
  </div>`;

  const cam = cameraLibras($('#cam', el), {
    modo: 'gravar',
    altura: 300,
    aoExemplo: (seq) => {
      if (!gravando) { toast('Escolha a palavra e toque em “Gravar exemplos” antes.'); return; }
      gravando.exemplos.push(seq);
      if (gravando.exemplos.length >= gravando.meta) salvarGravacao(); else pintarAba();
    },
    aoSinal: (r) => { teste = juntarSinal(teste, r.texto); const t = $('#txt-teste', el); if (t) t.value = teste; },
    aoTrocar: (a, n) => { teste = trocarUltimo(teste, a, n); const t = $('#txt-teste', el); if (t) t.value = teste; },
  });

  function salvarGravacao() {
    const v = lerVocabulario();
    const existente = v.sinais.find((s) => s.texto.toLowerCase() === gravando.texto.toLowerCase());
    if (existente) existente.exemplos.push(...gravando.exemplos);
    else v.sinais.push({ id: 's' + Date.now(), texto: gravando.texto, exemplos: gravando.exemplos });
    salvarVocabulario(v);
    toast(`Sinal “${gravando.texto}” salvo com ${gravando.exemplos.length} exemplo(s).`);
    gravando = null; pintarAba(); pintarVoc(); cam.repintar();
  }

  function pintarAba() {
    const box = $('#painel-aba', el);
    el.querySelectorAll('[data-s="aba"]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.x === aba));
    if (aba === 'ensinar') {
      box.innerHTML = gravando
        ? `<div class="aviso aviso-laranja" style="margin:0;flex-direction:column;gap:8px">
            <strong style="font-size:18px">Gravando “${esc(gravando.texto)}”: exemplo ${gravando.exemplos.length + 1} de ${gravando.meta}</strong>
            <span>Faça o sinal e depois abaixe as mãos. Repita até completar.</span>
            <div style="display:flex;gap:6px">${Array.from({ length: gravando.meta }, (_, i) => `<span style="width:28px;height:8px;border-radius:999px;background:${i < gravando.exemplos.length ? 'var(--roxo)' : '#fff'}"></span>`).join('')}</div>
            <div class="controles">${gravando.exemplos.length ? `<button type="button" class="btn btn-sm btn-roxo" data-s="salvar-ja">Salvar com ${gravando.exemplos.length}</button>` : ''}<button type="button" class="btn btn-sm btn-contorno" data-s="cancelar">Cancelar</button></div>
          </div>`
        : `<form id="form-novo" style="display:flex;flex-direction:column;gap:10px">
            <label class="rotulo">Palavra ou frase em português<input id="novo-texto" class="campo" style="min-height:48px" maxlength="80" placeholder="Ex.: Obrigada" autocomplete="off"></label>
            <div style="display:flex;flex-wrap:wrap;gap:6px" aria-label="Sugestões">${SUGESTOES.map((s) => `<button type="button" class="chip" style="min-height:36px;font-size:13px;padding:0 12px" data-s="sugestao" data-t="${esc(s)}">${esc(s)}</button>`).join('')}</div>
            <button type="submit" class="btn btn-lg btn-roxo" style="align-self:flex-start">${icone('gravar', { size: 18 })} Gravar ${POR_SINAL} exemplos</button>
          </form>`;
    } else {
      box.innerHTML = `<label class="rotulo" for="txt-teste">Texto reconhecido (você pode corrigir)</label>
        <textarea id="txt-teste" class="campo" rows="2" style="font-size:20px;font-weight:700">${esc(teste)}</textarea>
        <div class="controles" style="margin-top:8px"><button type="button" class="btn btn-sm btn-contorno" data-s="limpar-teste">Limpar</button></div>`;
    }
  }

  function pintarVoc() {
    const v = lerVocabulario();
    $('#voc-n', el).textContent = `${v.sinais.length} sinal(is)`;
    $('#rigor', el).value = v.rigor;
    $('#voc', el).innerHTML = v.sinais.length
      ? v.sinais.map((s) => `<li class="ok" style="align-items:center"><span class="marca" aria-hidden="true">${icone('mao', { size: 14, stroke: '#2A0F45' })}</span>
          <span style="flex:1;min-width:0"><strong style="display:block;font-size:16px;color:var(--roxo)">${esc(s.texto)}</strong><span class="via">${s.exemplos.length} exemplo(s)</span></span>
          <button type="button" class="btn btn-sm btn-contorno" data-s="mais" data-id="${esc(s.id)}" aria-label="Gravar mais exemplos de ${esc(s.texto)}">+ exemplo</button>
          <button type="button" class="btn btn-sm btn-link" data-s="excluir" data-id="${esc(s.id)}" aria-label="Excluir ${esc(s.texto)}">Excluir</button></li>`).join('')
      : `<li>Nenhum sinal ainda. Comece por palavras que você usaria numa delegacia, como “Ajuda”, “Foto” ou “Polícia”.</li>`;
  }

  function iniciarGravacao(texto, meta = POR_SINAL) {
    texto = texto.trim();
    if (!texto) { toast('Escreva a palavra do sinal.'); return; }
    gravando = { texto, exemplos: [], meta };
    pintarAba();
    if (!cam.ligada()) cam.ligar().catch((e) => console.error(e));
  }

  el.addEventListener('submit', (e) => { if (e.target.id === 'form-novo') { e.preventDefault(); iniciarGravacao($('#novo-texto', el).value); } });
  el.addEventListener('input', (e) => { if (e.target.id === 'txt-teste') teste = e.target.value; });
  el.addEventListener('change', async (e) => {
    if (e.target.id === 'rigor') { const v = lerVocabulario(); v.rigor = e.target.value; salvarVocabulario(v); toast('Rigor atualizado.'); }
    if (e.target.id === 'importar') {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      try {
        const novo = validarVocabulario(JSON.parse(await f.text()));
        const v = lerVocabulario();
        novo.sinais.forEach((s) => { const ex = v.sinais.find((x) => x.texto.toLowerCase() === s.texto.toLowerCase()); if (ex) ex.exemplos.push(...s.exemplos); else v.sinais.push(s); });
        salvarVocabulario(v); pintarVoc(); cam.repintar();
        toast(`${novo.sinais.length} sinal(is) importado(s).`);
      } catch (err) { toast('Não consegui importar: ' + err.message); }
    }
  });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-s]'); if (!b) return;
    const a = b.dataset.s;
    if (a === 'aba') {
      aba = b.dataset.x; gravando = null;
      cam.trocarModo(aba === 'ensinar' ? 'gravar' : 'reconhecer');
      pintarAba();
    }
    if (a === 'sugestao') { $('#novo-texto', el).value = b.dataset.t; $('#novo-texto', el).focus(); }
    if (a === 'cancelar') { gravando = null; pintarAba(); }
    if (a === 'salvar-ja') salvarGravacao();
    if (a === 'limpar-teste') { teste = ''; pintarAba(); }
    if (a === 'mais') { const s = lerVocabulario().sinais.find((x) => x.id === b.dataset.id); if (s) { aba = 'ensinar'; cam.trocarModo('gravar'); iniciarGravacao(s.texto, 2); } }
    if (a === 'excluir') {
      const v = lerVocabulario(); const s = v.sinais.find((x) => x.id === b.dataset.id);
      if (s && confirm(`Excluir o sinal “${s.texto}”?`)) { v.sinais = v.sinais.filter((x) => x.id !== s.id); salvarVocabulario(v); pintarVoc(); cam.repintar(); }
    }
    if (a === 'tipo') { salvarConfig(Object.assign(lerConfig(), { tipo: b.dataset.x })); pintarServ(); cam.repintar(); }
    if (a === 'testar-serv') {
      const c = Object.assign(lerConfig(), lerForm(), { tipo: 'servico' });
      if (!usaServico(c)) { toast('Preencha um endereço https primeiro.'); return; }
      const st = $('#serv-status', el);
      st.innerHTML = '<p class="aviso aviso-info" style="margin:0">Testando…</p>';
      chamarServico([], c).then((r) => { st.innerHTML = `<p class="aviso aviso-verde" style="margin:0">O serviço respondeu no formato esperado${r.texto ? ` (“${esc(r.texto)}”)` : ''}. Toque em “Salvar e usar”.</p>`; })
        .catch((err) => { st.innerHTML = `<p class="aviso aviso-rosa" style="margin:0">Não funcionou: ${esc(err.message)}. Confira o endereço, a chave e se o serviço aceita pedidos deste site (CORS).</p>`; });
    }
    if (a === 'exportar') {
      const blob = new Blob([JSON.stringify(lerVocabulario())], { type: 'application/json' });
      const url = URL.createObjectURL(blob); const l = document.createElement('a');
      l.href = url; l.download = 'liva-meus-sinais.json'; document.body.appendChild(l); l.click(); l.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    }
  });

  function pintarServ() {
    const c = lerConfig();
    el.querySelectorAll('[data-s="tipo"]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.x === c.tipo));
    $('#serv-nome', el).value = c.nome; $('#serv-url', el).value = c.url; $('#serv-chave', el).value = c.chave;
    $('#form-serv', el).hidden = c.tipo !== 'servico';
    $('#serv-status', el).innerHTML = c.tipo !== 'servico'
      ? '<p class="via" style="margin:0">Agora: a câmera reconhece os sinais cadastrados acima, sem internet depois do primeiro uso.</p>'
      : usaServico(c) ? `<p class="aviso aviso-verde" style="margin:0">Agora: a câmera envia os pontos das mãos para <strong>${esc(c.nome || c.url)}</strong>. Se ele falhar, a LIVA usa os sinais deste aparelho e avisa.</p>`
      : '<p class="aviso aviso-laranja" style="margin:0">Preencha o endereço do serviço (https) e toque em “Salvar e usar”. Até lá, a câmera usa os sinais deste aparelho.</p>';
  }
  function lerForm() { return { nome: $('#serv-nome', el).value.trim(), url: $('#serv-url', el).value.trim(), chave: $('#serv-chave', el).value.trim() }; }
  el.addEventListener('submit', async (e) => {
    if (e.target.id !== 'form-serv') return;
    e.preventDefault();
    const f = lerForm(), c = Object.assign(lerConfig(), f, { tipo: 'servico' });
    if (!usaServico(c)) { toast('Use um endereço https (ou localhost para testes).'); return; }
    if (!lerConfig().consentido || lerConfig().url !== c.url) {
      const ok = await dialogo({
        titulo: 'Enviar os pontos das mãos para um serviço?',
        html: `<p style="margin:0">Cada sinal feito na câmera vai gerar o envio das <strong>posições das mãos</strong> (números, sem imagem) para <strong>${esc(c.nome || new URL(c.url).host)}</strong>. O vídeo não é enviado.</p><p style="margin:12px 0 0">Use só serviços em que você confia e cuja política de privacidade você conhece.</p>`,
        botoes: [{ valor: true, texto: 'Usar este serviço', classe: 'btn-roxo' }, { valor: false, texto: 'Cancelar', classe: 'btn-contorno' }],
      });
      if (!ok) return;
    }
    salvarConfig(Object.assign(c, { consentido: true })); pintarServ(); cam.repintar();
    toast('Serviço salvo.');
  });

  pintarAba(); pintarVoc(); pintarServ();
  return () => cam.destruir();
}
