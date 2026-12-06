// Página inicial (mesmo conteúdo e identidade do protótipo no canvas, com as novas abas).
import { icone } from '../util.js';

const cartao = (href, cor, fg, ic, icCor, titulo, texto, textoCor, borda = '') => `
<a href="${href}" class="card-acao" style="display:flex;flex-direction:column;gap:14px;min-height:220px;padding:26px;border-radius:28px;background:${cor};color:${fg};text-decoration:none;${borda}">
  ${icone(ic, { size: 44, stroke: icCor })}
  <span class="display" style="font-size:28px;line-height:1.05;letter-spacing:-.5px">${titulo}</span>
  <span style="font-size:16px;line-height:1.45;font-weight:500;color:${textoCor}">${texto}</span>
</a>`;

const numero = (n, t, d) => `<div style="padding:22px;border-radius:24px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16)">
  <p class="display" style="margin:0;font-size:40px;color:var(--laranja)">${n}</p>
  <p style="margin:8px 0 0;font-weight:700;font-size:18px">${t}</p>
  <p style="margin:6px 0 0;font-size:15px;line-height:1.5;color:var(--lilas)">${d}</p></div>`;

const passo = (n, bg, fg, t, d) => `<li style="padding:28px;border-radius:28px;background:#fff">
  <span class="display" style="display:flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:50%;background:${bg};font-size:22px;color:${fg}">${n}</span>
  <h3 style="margin:20px 0 8px;font-size:22px;color:var(--roxo)">${t}</h3>
  <p style="margin:0;font-size:16px;line-height:1.5;color:var(--texto-2)">${d}</p></li>`;

export function montar(el) {
  el.innerHTML = `
<section style="max-width:1240px;margin:0 auto;padding:64px 24px 56px;display:flex;flex-wrap:wrap;gap:48px;align-items:center">
  <div style="flex:1 1 520px;min-width:0">
    <p style="display:inline-flex;align-items:center;gap:8px;margin:0 0 22px;padding:8px 14px;border-radius:999px;background:#fff;font-weight:700;font-size:14px;color:var(--roxo)"><span style="width:10px;height:10px;border-radius:50%;background:var(--laranja)"></span>Acolhimento digital em Libras, texto e voz</p>
    <h1 class="display" style="margin:0;font-size:clamp(44px,6vw,82px);line-height:.98;letter-spacing:-2.5px;color:var(--roxo)">Você não está <span style="color:var(--magenta)">sozinha</span>. E não precisa contar tudo <span style="background:var(--laranja);color:var(--roxo);padding:0 12px;border-radius:18px">de uma vez</span>.</h1>
    <p style="margin:26px 0 0;font-size:20px;line-height:1.55;max-width:560px;color:var(--texto-2)">A LIVA acolhe mulheres que sofreram violência digital, como vazamento de fotos, montagens falsas, chantagem e perseguição. Converse do seu jeito, organize suas provas e saia com um relatório pronto para a denúncia.</p>
    <div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:34px">
      <a href="#/chat" class="btn btn-lg btn-laranja" style="min-height:58px">Converse conosco ${icone('seta', { size: 20, width: 2.4 })}</a>
      <a href="#/chat" class="btn btn-lg btn-magenta" style="min-height:58px">Preciso de ajuda</a>
    </div>
    <p style="margin:22px 0 0;display:flex;align-items:center;gap:8px;font-size:14px;color:var(--texto-4)">${icone('cadeado', { size: 18, stroke: '#2A0F45' })} Sem cadastro. Seus dados ficam só no seu aparelho.</p>
  </div>
  <div aria-hidden="true" style="flex:1 1 440px;min-width:0;display:flex;justify-content:center">
    <div style="position:relative;width:100%;max-width:500px;aspect-ratio:1/1.05">
      <div style="position:absolute;left:6%;top:4%;width:88%;aspect-ratio:1;border-radius:50%;background:var(--roxo)"></div>
      <div style="position:absolute;right:0;top:0;width:42%;aspect-ratio:2/1;border-radius:999px 999px 0 0;background:var(--laranja)"></div>
      <div style="position:absolute;left:0;bottom:6%;width:34%;aspect-ratio:1;border-radius:0 999px 999px 0;background:var(--magenta)"></div>
      <svg viewBox="0 0 200 200" style="position:absolute;left:22%;top:16%;width:56%">
        <g fill="#FF6B1F"><ellipse cx="100" cy="48" rx="24" ry="44"/><ellipse cx="100" cy="152" rx="24" ry="44"/><ellipse cx="48" cy="100" rx="44" ry="24"/><ellipse cx="152" cy="100" rx="44" ry="24"/></g>
        <g fill="#D62A7A" transform="rotate(45 100 100)"><ellipse cx="100" cy="56" rx="18" ry="36"/><ellipse cx="100" cy="144" rx="18" ry="36"/><ellipse cx="56" cy="100" rx="36" ry="18"/><ellipse cx="144" cy="100" rx="36" ry="18"/></g>
        <circle cx="100" cy="100" r="26" fill="#F4F1F3"/><circle cx="100" cy="100" r="12" fill="#2A0F45"/>
      </svg>
      <svg viewBox="0 0 120 120" style="position:absolute;right:2%;bottom:0;width:26%"><path d="M10 110 Q 10 10 110 10" fill="none" stroke="#2A0F45" stroke-width="10" stroke-linecap="round"/><path d="M34 110 Q 34 34 110 34" fill="none" stroke="#FF6B1F" stroke-width="10" stroke-linecap="round"/><path d="M58 110 Q 58 58 110 58" fill="none" stroke="#D62A7A" stroke-width="10" stroke-linecap="round"/></svg>
      <div style="position:absolute;left:-2%;top:60%;background:#fff;border-radius:22px 22px 22px 6px;padding:14px 18px;box-shadow:0 18px 40px rgba(42,15,69,.22);max-width:250px">
        <p class="eyebrow" style="font-size:12px">LIVA</p>
        <p style="margin:4px 0 0;font-size:15px;line-height:1.4">Oi. Estou aqui com você. Quer conversar em Libras ou por texto?</p>
      </div>
      <div style="position:absolute;right:4%;top:48%;background:#fff;border-radius:22px 22px 6px 22px;padding:12px 16px;box-shadow:0 18px 40px rgba(42,15,69,.22);display:flex;gap:8px;align-items:center">
        <span style="width:10px;height:10px;border-radius:50%;background:var(--laranja)"></span><span style="font-size:14px;font-weight:700;color:var(--roxo)">Relato pronto para a delegacia</span>
      </div>
    </div>
  </div>
</section>

<section aria-label="Por onde começar" style="max-width:1240px;margin:0 auto;padding:8px 24px 72px">
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:18px">
    ${cartao('#/chat', 'var(--laranja)', 'var(--roxo)', 'chat', 'currentColor', 'Converse conosco', 'Uma conversa no seu ritmo, sem julgamento.', 'var(--roxo)')}
    ${cartao('#/chat', 'var(--roxo)', '#fff', 'balanca', '#FF6B1F', 'Entenda seus direitos', 'A lei explicada sem juridiquês, para o seu caso.', 'var(--lilas)')}
    ${cartao('#/chat', 'var(--magenta-texto)', '#fff', 'coracao', 'currentColor', 'Preciso de ajuda', 'Canais que atendem por texto e WhatsApp, agora.', '#fff')}
    ${cartao('#/chat', '#fff', 'var(--roxo)', 'doc', '#D62A7A', 'Como denunciar', 'Passo a passo e um relatório pronto para levar.', 'var(--texto-2)', 'border:2px solid var(--roxo);')}
  </div>
</section>

<section aria-labelledby="sem-interprete" style="max-width:1240px;margin:0 auto;padding:0 24px 80px">
  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px;margin-bottom:24px">
    <h2 id="sem-interprete" class="display" style="margin:0;font-size:clamp(32px,4vw,50px);line-height:1;color:var(--roxo);max-width:640px">Na delegacia, sem intérprete? A LIVA vai com você.</h2>
    <p style="margin:0;font-size:17px;line-height:1.5;color:var(--texto-2);max-width:420px">Encontre um atendimento perto, mostre seu relato em letras grandes, ouça em voz alta e converse por escrito com quem atende.</p>
  </div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:18px">
    <a href="#/ajuda-perto" class="card-acao" style="position:relative;overflow:hidden;display:flex;flex-direction:column;gap:12px;padding:28px;border-radius:28px;background:#fff;color:var(--roxo);text-decoration:none;min-height:200px">
      <div aria-hidden="true" class="deco circulo" style="right:-40px;top:-40px;width:140px;height:140px;background:var(--laranja)"></div>
      ${icone('pino', { size: 40, stroke: '#D62A7A' })}
      <span class="display" style="font-size:28px;line-height:1.05;position:relative">Encontre ajuda perto de você</span>
      <span style="font-size:16px;line-height:1.45;color:var(--texto-2)">Delegacias da Mulher, Defensorias e centros de referência no mapa, com rota.</span></a>
    <a href="#/conversa" class="card-acao" style="position:relative;overflow:hidden;display:flex;flex-direction:column;gap:12px;padding:28px;border-radius:28px;background:var(--roxo);color:#fff;text-decoration:none;min-height:200px">
      <div aria-hidden="true" class="deco meia-lua" style="right:20px;bottom:-1px;width:120px;height:60px;background:var(--magenta)"></div>
      ${icone('pessoas', { size: 40, stroke: '#FF6B1F' })}
      <span class="display" style="font-size:28px;line-height:1.05">Estou conversando com alguém</span>
      <span style="font-size:16px;line-height:1.45;color:var(--lilas)">Você escreve e mostra em tela grande. A outra pessoa fala e você lê.</span></a>
    <a href="#/relatorio?voz=1" class="card-acao" style="position:relative;overflow:hidden;display:flex;flex-direction:column;gap:12px;padding:28px;border-radius:28px;background:var(--laranja);color:var(--roxo);text-decoration:none;min-height:200px">
      ${icone('alto', { size: 40, stroke: '#2A0F45' })}
      <span class="display" style="font-size:28px;line-height:1.05">Preciso contar o que aconteceu, mas não tenho intérprete</span>
      <span style="font-size:16px;line-height:1.45">Seu relato lido em voz alta, completo ou resumido.</span></a>
  </div>
</section>

<section id="sec-libras" style="background:var(--roxo);color:#fff;position:relative;overflow:hidden">
  <div aria-hidden="true" class="deco circulo" style="right:-120px;top:-120px;width:380px;height:380px;background:var(--laranja)"></div>
  <div aria-hidden="true" class="deco meia-lua" style="left:-60px;bottom:0;width:260px;height:130px;background:var(--magenta)"></div>
  <div style="position:relative;max-width:1240px;margin:0 auto;padding:88px 24px;display:flex;flex-wrap:wrap;gap:56px;align-items:center">
    <div style="flex:1 1 460px;min-width:0">
      <p style="margin:0 0 14px;font-weight:700;font-size:14px;letter-spacing:1.4px;text-transform:uppercase;color:var(--laranja-texto)">Feita com e para mulheres surdas</p>
      <h2 class="display" style="margin:0;font-size:clamp(36px,4.4vw,58px);line-height:1.02;letter-spacing:-1.5px">Converse do seu jeito. Você confere tudo antes de enviar.</h2>
      <p style="margin:22px 0 0;font-size:19px;line-height:1.55;color:var(--lilas);max-width:540px">Muitos canais de denúncia só atendem por telefone, e nem sempre há intérprete na delegacia. Aqui você conversa por texto, por botões ou por voz, e vê as respostas da LIVA em Libras com o VLibras.</p>
      <a href="#/chat" class="btn btn-lg btn-laranja" style="margin-top:30px">Começar agora</a>
    </div>
    <div style="flex:1 1 440px;min-width:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px">
      ${numero('01', 'Respostas em Libras', 'O avatar do VLibras, do governo federal, sinaliza os textos.')}
      ${numero('02', 'Você corrige o que quiser', 'Tudo é editável. Nada é enviado sem você.')}
      ${numero('03', 'Relato em voz alta', 'Para quando só há telefone ou ninguém sabe Libras.')}
      ${numero('04', 'Sem ligação telefônica', 'Indicamos canais que atendem por texto.')}
    </div>
  </div>
</section>

<section id="sec-como" style="max-width:1240px;margin:0 auto;padding:96px 24px 72px">
  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:20px;margin-bottom:40px">
    <h2 class="display" style="margin:0;font-size:clamp(36px,4.4vw,58px);line-height:1;letter-spacing:-1.5px;color:var(--roxo);max-width:640px">Do primeiro “oi” ao relatório da denúncia.</h2>
    <p style="margin:0;font-size:18px;line-height:1.5;color:var(--texto-2);max-width:400px">Você pode pular perguntas, pausar e voltar depois. Quem decide o ritmo é você.</p>
  </div>
  <ol style="list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:18px">
    ${passo(1, 'var(--laranja)', 'var(--roxo)', 'Converse', 'Escolha texto, voz ou botões. Troque quando quiser.')}
    ${passo(2, 'var(--magenta)', '#fff', 'Conte no seu tempo', 'Uma pergunta simples por vez. Pule o que não quiser responder.')}
    ${passo(3, 'var(--roxo)', '#fff', 'Guarde as provas', 'Datas, links, prints e arquivos organizados em um só lugar.')}
    ${passo(4, 'var(--tinta)', 'var(--laranja)', 'Leve o relatório', 'Revise, edite, baixe e mostre em letras grandes na delegacia.')}
  </ol>
</section>

<section id="sec-privacidade" style="max-width:1240px;margin:0 auto;padding:0 24px 88px">
  <div style="border-radius:40px;background:#fff;padding:clamp(28px,5vw,64px);display:flex;flex-wrap:wrap;gap:40px;align-items:center;position:relative;overflow:hidden">
    <div aria-hidden="true" class="deco circulo" style="right:-40px;bottom:-40px;width:200px;height:200px;border:28px solid var(--laranja)"></div>
    <div style="flex:1 1 360px;min-width:0">
      <h2 class="display" style="margin:0;font-size:clamp(32px,3.6vw,48px);line-height:1.04;color:var(--roxo)">Sua segurança vem antes de tudo.</h2>
      <p style="margin:18px 0 0;font-size:18px;line-height:1.55;color:var(--texto-2)">A LIVA orienta e organiza. Ela não substitui advogada, Defensoria Pública nem polícia, mas ajuda você a chegar lá preparada.</p>
    </div>
    <ul style="flex:1 1 420px;min-width:0;list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:14px;position:relative">
      <li class="aviso aviso-info" style="font-size:17px;padding:18px 20px;border-radius:20px">${icone('cadeado', { size: 26, stroke: '#B0185F' })}<span><strong>As provas não saem do seu celular.</strong> Ficam guardadas só aqui.</span></li>
      <li class="aviso aviso-info" style="font-size:17px;padding:18px 20px;border-radius:20px">${icone('check', { size: 26, stroke: '#B0185F' })}<span><strong>Nada é enviado sem sua aprovação.</strong> Você vê e decide antes.</span></li>
      <li class="aviso aviso-info" style="font-size:17px;padding:18px 20px;border-radius:20px">${icone('sair', { size: 26, stroke: '#B0185F' })}<span><strong>Saída rápida em todas as telas.</strong> Um toque, ou Esc duas vezes, e você sai da LIVA.</span></li>
    </ul>
  </div>
</section>

<section aria-label="Contatos de emergência" style="background:var(--laranja)">
  <div style="max-width:1240px;margin:0 auto;padding:48px 24px;display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:space-between">
    <h2 class="display" style="margin:0;font-size:34px;line-height:1.05;color:var(--roxo);flex:1 1 300px">Em perigo agora?</h2>
    <div style="display:flex;flex-wrap:wrap;gap:12px">
      <div style="padding:14px 22px;border-radius:20px;background:var(--roxo);color:#fff"><p class="display" style="margin:0;font-size:28px">190</p><p style="margin:2px 0 0;font-size:14px">Polícia Militar</p></div>
      <div style="padding:14px 22px;border-radius:20px;background:var(--roxo);color:#fff"><p class="display" style="margin:0;font-size:28px">180</p><p style="margin:2px 0 0;font-size:14px">Central da Mulher · também por WhatsApp</p></div>
      <div style="padding:14px 22px;border-radius:20px;background:#fff;color:var(--roxo)"><p class="display" style="margin:0;font-size:28px">SaferNet</p><p style="margin:2px 0 0;font-size:14px">Ajuda online em crimes na internet</p></div>
    </div>
  </div>
</section>

<footer style="background:var(--tinta);color:var(--lilas-2)">
  <div style="max-width:1240px;margin:0 auto;padding:40px 24px 120px;display:flex;flex-wrap:wrap;gap:24px;justify-content:space-between;align-items:center">
    <span class="display" style="font-size:32px;color:#fff">LIVA</span>
    <p style="margin:0;font-size:14px;line-height:1.5;max-width:620px">A LIVA orienta e organiza. Ela não substitui advogada, Defensoria Pública nem polícia. Informações jurídicas conferidas em 05/12/2026.</p>
  </div>
</footer>

<a href="#/chat" class="bolinha-ajuda btn">
  <span class="bola pulso">${icone('balao', { size: 28, stroke: '#2A0F45', width: 2.2 })}</span>
  <span class="txt">Você precisa de ajuda?</span>
</a>`;
}
