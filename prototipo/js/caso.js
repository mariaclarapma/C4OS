// Regras do caso: perguntas, orientações, relatório e textos para leitura em voz alta.
// O texto jurídico segue docs/base-juridica (conferido em 05/12/2026).

export const TIPOS = [
  { id: 'vazamento', label: 'Divulgaram fotos ou vídeos íntimos', curto: 'divulgação de imagem íntima sem consentimento' },
  { id: 'deepfake', label: 'Fizeram uma montagem falsa (deepfake)', curto: 'montagem íntima falsa (deepfake)' },
  { id: 'sextorsao', label: 'Estão me chantageando', curto: 'chantagem (sextorsão)' },
  { id: 'perseguicao', label: 'Alguém me persegue ou vigia', curto: 'perseguição' },
  { id: 'outro', label: 'Outra coisa', curto: 'outra violência digital' },
];
export const PLATS = ['Instagram', 'WhatsApp', 'Telegram', 'TikTok', 'Facebook', 'X (Twitter)', 'Site ou fórum', 'Outro'];

export const RENDAS = [
  { id: 'sem', label: 'Não tenho renda', sm: 0 },
  { id: 'ate2', label: 'Até 2 salários mínimos', sm: 2 },
  { id: '2a3', label: 'De 2 a 3 salários mínimos', sm: 3 },
  { id: '3a5', label: 'De 3 a 5 salários mínimos', sm: 5 },
  { id: 'mais5', label: 'Mais de 5 salários mínimos', sm: 6 },
  { id: 'naosei', label: 'Não sei dizer', sm: null },
];
export const DEPENDENTES = ['Só eu', '2 pessoas', '3 pessoas', '4 pessoas', '5 ou mais'];
export const VULNERAB = [
  'Estou desempregada',
  'Dependo do dinheiro de quem me agrediu',
  'Tenho dívidas',
  'Gastos com saúde ou deficiência',
  'Cuido sozinha de filhos ou familiares',
  'Nenhuma dessas',
];

export const Q = [
  { key: 'safe', text: 'Antes de tudo: você está em segurança agora?', type: 'chips', options: ['Sim, estou segura', 'Não estou segura'] },
  { key: 'tipos', text: 'O que aconteceu com você? Pode escolher mais de uma opção, ou contar do seu jeito.', type: 'multi', options: TIPOS.map((t) => t.label) },
  { key: 'quando', text: 'Você lembra quando isso aconteceu? Pode ser aproximado.', type: 'date' },
  { key: 'plataformas', text: 'Em quais aplicativos ou sites isso aconteceu?', type: 'multi', options: PLATS },
  { key: 'links', text: 'Tem algum link, perfil ou número envolvido? Se tiver, cole aqui. Você não precisa abrir o conteúdo de novo.', type: 'text', ph: 'Ex.: instagram.com/perfil ou @usuario' },
  { key: 'local', text: 'Onde isso aconteceu? Pode ser um grupo, uma conversa privada ou um lugar físico.', type: 'text', ph: 'Ex.: grupo da turma no WhatsApp' },
  { key: 'descricao', text: 'Se quiser, conte com suas palavras o que aconteceu. Sem pressa.', type: 'text', ph: 'Escreva no seu ritmo…' },
  { key: 'arquivos', text: 'Você tem prints, vídeos ou outros arquivos? Eles ficam guardados só neste aparelho.', type: 'files' },
  { key: 'renda', text: 'Qual é, mais ou menos, a renda mensal da sua família?', type: 'chips', options: RENDAS.map((r) => r.label), intro: 'Agora, três perguntas sobre dinheiro. São opcionais e servem só para eu indicar atendimento jurídico gratuito. Elas não entram no relatório da denúncia.' },
  { key: 'dependentes', text: 'Quantas pessoas vivem com essa renda, contando com você?', type: 'chips', options: DEPENDENTES },
  { key: 'vulnerab', text: 'Tem alguma situação que pesa no seu dinheiro e que você queira contar? Pode escolher mais de uma.', type: 'multi', options: VULNERAB },
];

// Exemplos usados SOMENTE no botão "Preencher exemplo (demonstração)", sempre rotulado.
export const EXEMPLOS = {
  safe: 'Sim, agora estou segura em casa.',
  tipos: 'Meu ex postou fotos íntimas minhas num perfil falso e agora pede dinheiro para não mandar para minha família.',
  quando: 'Começou no sábado passado, à noite.',
  plataformas: 'Foi no Instagram e no WhatsApp.',
  links: 'instagram.com/perfil_falso_2026',
  local: 'Num grupo de WhatsApp da faculdade e no perfil falso.',
  descricao: 'Terminei o namoro em outubro. Ele criou um perfil falso, postou minhas fotos e me mandou mensagem pedindo Pix de 2 mil reais em 24 horas. Tenho medo de que mande para minha família.',
  arquivos: 'Tenho prints das mensagens e do perfil.',
  renda: 'De 2 a 3 salários mínimos.',
  dependentes: '3 pessoas.',
  vulnerab: 'Cuido sozinha da minha mãe.',
  fim: 'Quero acrescentar que ele também me mandou áudio ameaçando.',
};

export function parseTipos(t) {
  const s = t.toLowerCase(), out = [];
  if (/(foto|vídeo|video|nude|íntim|intim|vazar|vazou|postou)/.test(s)) out.push('vazamento');
  if (/(montagem|deepfake|falsa|\bia\b|inteligência)/.test(s)) out.push('deepfake');
  if (/(chantag|dinheiro|pix|pagar|exig)/.test(s)) out.push('sextorsao');
  if (/(persegu|vigi|me segue|stalk|rastre)/.test(s)) out.push('perseguicao');
  return out.length ? out : ['outro'];
}
export function parsePlats(t) {
  const s = t.toLowerCase();
  const achadas = PLATS.filter((p) => s.includes(p.split(' ')[0].toLowerCase()));
  return achadas.length ? achadas : [t];
}
export function parseRenda(t) {
  const s = t.toLowerCase();
  if (/(sem renda|não tenho|nao tenho|nenhuma)/.test(s)) return RENDAS[0].label;
  const n = parseFloat((s.match(/(\d+[.,]?\d*)/) || [])[1]?.replace(',', '.'));
  if (!isNaN(n)) {
    if (/sal[aá]rio/.test(s) || n <= 20) return n <= 2 ? RENDAS[1].label : n <= 3 ? RENDAS[2].label : n <= 5 ? RENDAS[3].label : RENDAS[4].label;
  }
  return t;
}

// Gatilhos de escalonamento (RN04): cópia de lib/gatilhos.ts, que o app e o n8n usam.
// O teste lib/gatilhos.test.ts confere que as duas listas são iguais.
export const PADROES = {
  ameaca: [
    '\\b(vai|vou|vamos|quer) (te |me )?(matar|machucar|bater|agredir|espancar|pegar)\\b',
    '\\bacabar com (voce|sua vida)\\b',
    '\\bquebrar (sua|tua|minha) cara\\b',
    '\\bameac\\w* (me |te )?(bater|matar|machucar|agredir)\\b',
    '\\b(tem|tenho|com) (uma )?arma\\b',
  ],
  acesso: [
    '\\bsabe onde (eu )?(moro|trabalho|estudo)\\b',
    '\\b(moramos|mora comigo|morando) juntos?\\b|\\bmora comigo\\b',
    '\\bapareceu (no meu|na minha|aqui)\\b',
    '\\bme (seguiu|segue|seguindo) ate\\b',
    '\\btem a chave\\b',
  ],
  menor: [
    '\\bminha (filha|sobrinha|neta|irma mais nova)\\b',
    '\\b(tenho|tem) (1[0-7]|[1-9]) anos\\b',
    '\\bmenor de idade\\b|\\bsou menor\\b',
    '\\badolescente\\b',
    '\\b(meu|minha) (filho|aluna|aluno)\\b',
  ],
  suicidio: [
    '\\bquero morrer\\b|\\bnao quero mais viver\\b',
    '\\b(vou|quero|penso em|pensei em|vontade de) me matar\\b',
    '\\bacabar com tudo\\b',
    '\\btirar (a )?minha (propria )?vida\\b',
    '\\bsentido (em )?viver\\b|\\bnao aguento mais\\b',
  ],
  prazo: [
    '\\bate (amanha|hoje|segunda|terca|quarta|quinta|sexta|sabado|domingo|meia noite|o fim do dia)\\b',
    '\\b(em|ate|dentro de) \\d+ ?(h|horas?|dias?|minutos?)\\b',
    '\\bprazo\\b',
    '\\bsenao (eu )?(posto|publico|mando|espalho)\\b',
  ],
};
const REGRAS = Object.entries(PADROES).map(([g, ps]) => [g, ps.map((p) => new RegExp(p))]);
// 'crise': risco de suicídio (mostra o CVV). 'perigo': qualquer outro gatilho (mostra a ajuda).
export const gatilho = (t) => {
  const s = t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const achados = REGRAS.filter(([, rs]) => rs.some((r) => r.test(s))).map(([g]) => g);
  return achados.includes('suicidio') ? 'crise' : achados.length ? 'perigo' : null;
};

export const tiposCurtos = (a) => (a.tipos || []).map((id) => (TIPOS.find((t) => t.id === id) || {}).curto).filter(Boolean);

export function enquadramento(a) {
  const t = a.tipos || [], out = [];
  if (t.includes('vazamento')) out.push('Divulgar cena íntima sem consentimento: Código Penal, art. 218-C.');
  if (t.includes('deepfake')) out.push('Montagem íntima falsa: Código Penal, art. 216-B, parágrafo único. Se a montagem for usada para humilhar, controlar ou chantagear, também pode ser violência psicológica, com pena maior quando usa IA (Código Penal, art. 147-B, parágrafo único).');
  if (t.includes('sextorsao')) out.push('Chantagem por dinheiro ou imagens: pode ser extorsão (Código Penal, art. 158) ou outro crime, conforme o caso.');
  if (t.includes('perseguicao')) out.push('Perseguição, online ou presencial: Código Penal, art. 147-A.');
  if (!out.length) out.push('Violência contra a mulher na internet pode ser crime. Uma delegacia ou a Defensoria pode avaliar o seu caso.');
  return out;
}
export function provas(a) {
  const out = ['Não apague as conversas e não bloqueie antes de fazer os prints.', 'Faça prints que mostrem a data, a hora e o endereço do perfil ou da publicação.', 'Copie e guarde o link de cada publicação.'];
  if ((a.tipos || []).includes('sextorsao')) out.push('Não pague e não envie mais fotos. Guarde a chave Pix ou a conta que pediram.');
  out.push('Guarde os arquivos aqui na LIVA: cada um recebe uma impressão digital.');
  return out;
}
export function passos(a) {
  const t = a.tipos || [], out = [];
  if (t.includes('vazamento') || t.includes('deepfake')) out.push('Peça a remoção à plataforma. Conteúdo íntimo deve sair do ar em até 2 horas após a notificação (Decreto 12.976/2026).');
  out.push('Registre a ocorrência na Delegacia da Mulher ou na delegacia online do seu estado. Leve este relatório.');
  out.push('Sem intérprete no atendimento? Você tem direito a recursos de comunicação acessíveis. Use “Preciso contar o que aconteceu, mas não tenho intérprete” e “Estou conversando com alguém”.');
  out.push('Para falar com alguém por texto: Ligue 180 pelo WhatsApp (61) 9610-0180, ou a SaferNet online.');
  return out;
}

// Orientação sobre atendimento jurídico gratuito (Defensoria Pública).
// Referência inicial: faixa de 2 a 5 salários mínimos. Nunca exclui ninguém.
export function defensoria(a) {
  const renda = RENDAS.find((r) => r.label === a.renda);
  const dep = a.dependentes ? (a.dependentes === 'Só eu' ? 1 : parseInt(a.dependentes, 10) || null) : null;
  const vul = (a.vulnerab || []).filter((v) => v !== 'Nenhuma dessas');
  const itens = [];
  let titulo = 'Você pode ter um advogado de graça, pela Defensoria Pública.';

  if (!renda || renda.sm === null) {
    itens.push('Sem a renda, não dá para eu estimar. Mas vale procurar a Defensoria: é ela que avalia o seu caso.');
  } else if (renda.sm <= 3) {
    itens.push('Pela renda que você informou, é bem provável que a Defensoria Pública atenda você de graça.');
  } else if (renda.sm <= 5) {
    itens.push('Sua renda está na faixa que muitas Defensorias aceitam, entre 2 e 5 salários mínimos. Vale procurar.');
  } else {
    titulo = 'Mesmo com renda maior, procure a Defensoria.';
    itens.push('Sua renda passa de 5 salários mínimos, mas isso não exclui você. A Defensoria olha a sua situação inteira, não só o salário.');
  }
  if (renda && renda.sm && dep && dep > 1) {
    const porPessoa = renda.sm / dep;
    itens.push(`Com ${dep} pessoas vivendo dessa renda, fica perto de ${porPessoa.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} salário(s) mínimo(s) por pessoa. Muitas Defensorias levam isso em conta.`);
  }
  if (vul.length) itens.push(`O que você contou (${vul.join(', ').toLowerCase()}) também conta a seu favor. Diga isso no atendimento.`);

  const relacao = /\b(ex|namorad|marido|companheir|esposo|noivo|pai|irmão|irmao|padrasto|tio|primo|família|familia)\b/i.test(a.descricao || '') || (a.vulnerab || []).includes('Dependo do dinheiro de quem me agrediu');
  if (relacao) itens.push('Se quem fez isso é ou foi seu parceiro, ou alguém da sua família, a Lei Maria da Penha (art. 28) garante a você acesso à Defensoria Pública.');

  itens.push('As regras mudam de um estado para outro e de uma cidade para outra. Nenhuma faixa de renda é um “não” automático.');
  itens.push('Leve, se tiver: documento com foto, comprovante de renda e de endereço. Se não tiver algum, vá assim mesmo.');
  itens.push('Outras opções gratuitas: núcleos de prática jurídica de faculdades de Direito e a assistência jurídica da OAB.');
  return { titulo, itens };
}

export const temRenda = (a) => !!(a.renda || a.dependentes || a.vulnerab);

export const SECOES = [
  ['resumo', 'Resumo do caso'], ['quando', 'Data e horário'], ['plataformas', 'Plataformas e links envolvidos'], ['local', 'Onde ocorreu'],
  ['relato', 'Relato da vítima'], ['enquadramento', 'Possível enquadramento legal'], ['proximos', 'Encaminhamentos sugeridos'], ['complemento', 'Informações complementares'],
];

export function montarRelatorio(s) {
  const a = s.ans, sk = s.pulos;
  const nf = (k) => (sk[k] ? `Não informado (${sk[k].toLowerCase()}).` : 'Não informado.');
  const tipos = tiposCurtos(a);
  return {
    resumo: (tipos.length ? 'Violência relatada: ' + tipos.join('; ') + '.' : 'Tipo de violência: ' + nf('tipos')) +
      (a.safe ? `\nSituação de segurança no momento do relato: ${a.safe === 'Não estou segura' ? 'a vítima relatou não estar segura' : 'a vítima relatou estar segura'}.` : ''),
    quando: a.quando || nf('quando'),
    plataformas: (a.plataformas && a.plataformas.length ? 'Plataformas: ' + a.plataformas.join(', ') + '.' : 'Plataformas: ' + nf('plataformas')) + '\n' + (a.links ? 'Links e perfis: ' + a.links : 'Links e perfis: ' + nf('links')),
    local: a.local || nf('local'),
    relato: a.descricao || 'A vítima preferiu não descrever o ocorrido neste momento.',
    enquadramento: enquadramento(a).map((x) => '• ' + x).join('\n') + '\nSugestão de enquadramento. A definição cabe à autoridade.',
    proximos: passos(a).map((x, i) => i + 1 + '. ' + x).join('\n'),
    complemento: (s.extra || []).join('\n'),
  };
}

const semPonto = (t) => String(t || '').trim().replace(/[.!?]+$/, '');

// Textos para "Preciso contar o que aconteceu, mas não tenho intérprete"
export function relatoCompleto(s) {
  const a = s.ans, r = s.relatorio || montarRelatorio(s);
  const tipos = tiposCurtos(a);
  const partes = [
    'Olá. Eu sou surda e me comunico em Libras. Não há intérprete aqui, então estou usando um aplicativo para contar o que aconteceu.',
    'Quero registrar uma ocorrência de violência digital.',
  ];
  if (tipos.length) partes.push(`O que aconteceu comigo: ${tipos.join(', ')}.`);
  if (a.quando) partes.push(`Quando: ${semPonto(a.quando)}.`);
  if (a.plataformas && a.plataformas.length) partes.push(`Aconteceu em: ${a.plataformas.join(', ')}.`);
  if (a.links) partes.push(`Perfis ou links envolvidos: ${semPonto(a.links)}.`);
  if (a.local) partes.push(`Onde: ${semPonto(a.local)}.`);
  if (a.descricao) partes.push(`Com as minhas palavras: ${semPonto(a.descricao)}.`);
  if (r.complemento) partes.push(`Também quero dizer: ${semPonto(r.complemento.replace(/\n/g, '. '))}.`);
  if (s.arquivos.length) partes.push(`Tenho ${s.arquivos.length} arquivo(s) de prova no meu celular e posso mostrar.`);
  partes.push('Por favor, fale comigo por escrito, olhando para mim, ou chame um intérprete de Libras. Obrigada.');
  return partes.join('\n');
}
export function relatoResumo(s) {
  const a = s.ans;
  const tipos = tiposCurtos(a);
  const partes = ['Sou surda e uso Libras. Estou sem intérprete.'];
  partes.push(`Quero registrar uma ocorrência de ${tipos.length ? tipos.join(' e ') : 'violência digital'}` + (a.plataformas && a.plataformas.length ? `, no ${a.plataformas.join(' e no ')}` : '') + (a.quando ? `, em ${semPonto(a.quando)}` : '') + '.');
  if (s.arquivos.length) partes.push('Tenho provas no celular.');
  partes.push('Por favor, fale comigo por escrito.');
  return partes.join('\n');
}

export function relatorioHTML(s) {
  const r = s.relatorio || montarRelatorio(s);
  const e = (x) => String(x || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const secs = SECOES.map(([k, t], i) => `<h2>${i + 1}. ${t}</h2><p>${e(r[k] || '—').replace(/\n/g, '<br>')}</p>`).join('');
  const linhas = s.arquivos.map((f) => `<tr><td>${e(f.nome)}</td><td>${e(f.tipo)}</td><td>${(f.tamanho / 1024).toFixed(1)} KB</td><td>${e(f.modificado)}</td><td style="font-family:monospace;font-size:11px;word-break:break-all">${e(f.hash)}</td></tr>`).join('');
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Relatório ${e(s.protocolo)}</title><style>body{font-family:Arial,sans-serif;max-width:780px;margin:40px auto;color:#16101C;line-height:1.55;padding:0 20px}header{background:#2A0F45;color:#fff;padding:24px;border-radius:8px}h1{margin:8px 0 0}h2{color:#B0185F;font-size:15px;text-transform:uppercase;letter-spacing:.5px;margin-top:26px}table{width:100%;border-collapse:collapse;font-size:13px}td,th{border:1px solid #ddd;padding:6px;text-align:left}.nota{background:#F4F1F3;padding:12px;border-radius:6px;font-size:12px;margin-top:24px}</style></head><body><header><strong>LIVA</strong><h1>Relatório de ocorrência de violência digital</h1><div>Referência ${e(s.protocolo)} · Gerado em ${e(s.criado)}</div></header>${secs}<h2>${SECOES.length + 1}. Evidências anexadas</h2>${linhas ? `<table><tr><th>Arquivo</th><th>Tipo</th><th>Tamanho</th><th>Última alteração</th><th>SHA-256</th></tr>${linhas}</table>` : '<p>Nenhum arquivo anexado.</p>'}<p class="nota">Documento organizado pela vítima com apoio da LIVA. A LIVA orienta e organiza; não substitui advogada, Defensoria Pública nem polícia. A pessoa comunicante é surda e solicita atendimento com intérprete de Libras ou por escrito.</p></body></html>`;
}
