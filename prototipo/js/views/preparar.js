// "Preparar meu atendimento": depois de escolher uma delegacia ou Defensoria no mapa.
import { esc, icone } from '../util.js';
import { store } from '../store.js';

export function montar(el) {
  const s = store.get(), l = s.local;
  const temCaso = Object.keys(s.ans).length > 0;
  const passo = (n, href, bg, fg, ic, titulo, texto) => `<li><a href="${href}" class="card-acao" style="display:flex;gap:18px;align-items:flex-start;padding:24px;border-radius:28px;background:${bg};color:${fg};text-decoration:none;min-height:150px">
    <span class="display" style="flex:none;width:56px;height:56px;border-radius:50%;background:${fg};color:${bg};display:flex;align-items:center;justify-content:center;font-size:24px">${n}</span>
    <span style="display:flex;flex-direction:column;gap:8px">${icone(ic, { size: 30 })}<span class="display" style="font-size:26px;line-height:1.05">${titulo}</span><span style="font-size:16px;line-height:1.45;font-weight:500">${texto}</span></span></a></li>`;

  el.innerHTML = `<div style="max-width:1100px;margin:0 auto;padding:20px;display:flex;flex-direction:column;gap:16px">
    <a href="#/ajuda-perto" class="btn btn-sm" style="align-self:flex-start;background:#fff;color:var(--roxo)">${icone('voltar', { size: 16, width: 2.4 })} Voltar ao mapa</a>
    <section class="card-roxo" style="padding:clamp(24px,4vw,44px)">
      <div aria-hidden="true" class="deco circulo" style="right:-70px;top:-70px;width:240px;height:240px;background:var(--laranja)"></div>
      <div aria-hidden="true" class="deco meia-lua" style="right:200px;bottom:0;width:100px;height:50px;background:var(--magenta)"></div>
      <p style="position:relative;margin:0;font-weight:800;font-size:13px;letter-spacing:1.2px;text-transform:uppercase;color:var(--laranja-texto)">Preparar meu atendimento</p>
      ${l ? `<h1 class="display" style="position:relative;margin:8px 0 0;font-size:clamp(30px,4vw,48px);line-height:1.02;max-width:760px">${esc(l.nome)}</h1>
        <p style="position:relative;margin:10px 0 0;font-size:16px;line-height:1.5;color:var(--lilas);max-width:700px">${esc(l.tipoNome)}${l.end ? ' · ' + esc(l.end) : ''}${l.horario ? '<br>Horário: ' + esc(l.horario) : ''}${l.tel ? '<br>Telefone: ' + esc(l.tel) : ''}</p>
        <div class="controles" style="position:relative;margin-top:16px">
          <a class="btn btn-laranja" target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=${l.origem.lat}%2C${l.origem.lon}%3B${l.lat}%2C${l.lon}">${icone('rota', { size: 16 })} Ver rota</a>
          ${l.tel ? `<a class="btn btn-contorno-claro" href="tel:${esc(l.tel.replace(/[^\d+]/g, ''))}">${icone('telefone', { size: 16 })} Ligar (alguém pode ligar por você)</a>` : ''}
        </div>`
      : `<h1 class="display" style="position:relative;margin:8px 0 0;font-size:clamp(30px,4vw,48px);line-height:1.02">Vamos preparar seu atendimento</h1>
        <p style="position:relative;margin:10px 0 0;font-size:16px;color:var(--lilas)">Você ainda não escolheu um local. <a href="#/ajuda-perto" style="color:#fff">Escolher no mapa</a></p>`}
    </section>
    ${l && !l.libras ? `<p class="aviso aviso-laranja" style="margin:0">${icone('info', { size: 18 })}<span>Não há informação confirmada de intérprete de Libras neste local. Os três passos abaixo ajudam você a se comunicar mesmo assim.</span></p>` : ''}
    ${temCaso ? '' : `<p class="aviso aviso-rosa" style="margin:0">${icone('chat', { size: 18 })}<span>Seu relatório ainda está vazio. <a href="#/chat">Converse com a LIVA</a> antes, para chegar com tudo organizado.</span></p>`}
    <ol style="list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px">
      ${passo(1, '#/relatorio', '#fff', 'var(--roxo)', 'doc', 'Ver meu relatório', 'Revise, complete e mostre o documento da denúncia.')}
      ${passo(2, '#/relatorio?voz=1', 'var(--laranja)', 'var(--roxo)', 'alto', 'Ouvir meu relato em voz alta', 'Completo ou resumido, com pausa e repetição. Também em letras grandes.')}
      ${passo(3, '#/conversa', 'var(--roxo)', '#fff', 'pessoas', 'Conversar com o atendente', 'Você escreve e mostra. A pessoa fala ou digita, e você lê.')}
    </ol>
    <section class="card">
      <h2 class="display" style="margin:0;font-size:24px;color:var(--roxo)">Antes de sair de casa</h2>
      <ul style="margin:12px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:6px;font-size:16px;line-height:1.5">
        <li>Celular carregado e, se puder, um carregador.</li>
        <li>Documento com foto. Se não tiver, vá assim mesmo.</li>
        <li>As provas no celular: prints, links e arquivos que você guardou na LIVA.</li>
        <li>Se puder, vá com alguém de confiança.</li>
        <li>Você pode pedir atendimento por escrito e pedir uma cópia do boletim de ocorrência.</li>
      </ul>
    </section>
  </div>`;
}
