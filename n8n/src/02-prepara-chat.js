// Workflow 2: gatilhos primeiro; se não houver, monta o pedido ao Claude
// com a base jurídica do tipo de caso. O texto chega já anonimizado pelo app.
const fs = require("fs");
const DIR = "/base-juridica";
const PADROES = /*PADROES*/;
const TIPOS = ["vazamento", "deepfake", "sextorsao", "perseguicao"];

const b = $input.first().json.body || {};
const mensagens = (Array.isArray(b.mensagens) ? b.mensagens : [])
  .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
  .slice(-12);
while (mensagens.length && mensagens[0].role !== "user") mensagens.shift();
const ultima = mensagens[mensagens.length - 1];
if (!ultima || ultima.role !== "user")
  return [{ json: { pular: true, statusCode: 400, body: { erro: "dados_invalidos", detalhes: ["mensagens: a última precisa ser da usuária"] } } }];

// 1. Gatilhos (RN04): respondem na hora, sem chamar a IA
const norm = ultima.content.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const gatilhos = Object.keys(PADROES).filter(g => PADROES[g].some(p => new RegExp(p).test(norm)));
if (gatilhos.length) {
  const resposta = gatilhos.includes("suicidio")
    ? "Sinto muito que você esteja passando por isso. Você não precisa enfrentar isso sozinha. O CVV atende 24 horas pelo 188, de graça."
    : "Sua segurança vem primeiro. Estas pessoas podem ajudar você agora.";
  return [{ json: { pular: true, statusCode: 200, body: { resposta, tipos: [], gravidade: "critica", escalar: true, gatilhos, fontes: [] } } }];
}

// 2. Base jurídica do tipo de caso (ou de todos, se ainda não se sabe o tipo)
const tipos = (Array.isArray(b.tipos) ? b.tipos : []).filter(t => TIPOS.includes(t));
const arquivos = [...(tipos.length ? tipos : TIPOS), "direitos", "mitos"];
const base = arquivos.map(a => fs.readFileSync(`${DIR}/${a}.md`, "utf8")).join("\n\n---\n\n");

const SISTEMA = `Você é a LIVA, um atendimento digital que acolhe mulheres vítimas de violência digital no Brasil: vazamento de imagens íntimas, deepfake, sextorsão e perseguição. Quem escreve pode estar com medo, com vergonha ou em perigo.

Como responder:
- Português do Brasil, linguagem simples: frases curtas, voz ativa, uma ideia por frase. No máximo 3 frases.
- Uma pergunta por vez. Ela sempre pode não responder.
- Deixe claro que a culpa não é dela. Nunca culpe, duvide ou diminua o que ela conta. Nunca escreva coisas como "por que você mandou", "você deveria ter", "o que você esperava", "tem certeza", "é só uma foto", "fique calma".
- Sobre leis, direitos e prazos, use só o texto entre <base_juridica>. Cite a fonte em "fontes" (por exemplo "CP, art. 218-C"). Se a resposta não está na base, diga que não sabe e indique a Defensoria Pública.
- Crimes são sempre sugestão, nunca certeza. Não prometa resultado. Você não substitui advogada, Defensoria Pública nem polícia.
- Em sextorsão: oriente a não pagar, não negociar, não apagar a conversa e guardar provas.
- Não peça nome, CPF, endereço nem telefone. Marcadores como [NOME] ou [TELEFONE] são dados que o app escondeu: não pergunte por eles.

Classifique o caso em "tipos" (pode ser mais de um, ou nenhum se ainda não der para saber) e a "gravidade".
Marque "escalar": true e gravidade "critica" se houver ameaça à integridade física, agressor com acesso a ela, pessoa menor de 18 anos, risco de suicídio ou chantagem com prazo.`;

const SCHEMA = {
  type: "object",
  properties: {
    resposta: { type: "string" },
    tipos: { type: "array", items: { type: "string", enum: TIPOS } },
    gravidade: { type: "string", enum: ["baixa", "media", "alta", "critica"] },
    escalar: { type: "boolean" },
    fontes: { type: "array", items: { type: "string" } },
  },
  required: ["resposta", "tipos", "gravidade", "escalar", "fontes"],
  additionalProperties: false,
};

const request = {
  model: "claude-opus-5-5",
  max_tokens: 4000,
  // A base fica em cache entre as mensagens da mesma conversa
  system: [{ type: "text", text: `${SISTEMA}\n\n<base_juridica>\n${base}\n</base_juridica>`, cache_control: { type: "ephemeral" } }],
  messages: mensagens.map(m => ({ role: m.role, content: m.content })),
  output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
  fallbacks: "default",
};
return [{ json: { pular: false, request } }];
