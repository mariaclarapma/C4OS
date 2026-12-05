// Workflow 3: recebe só o TEXTO do print (a imagem nunca sai do aparelho),
// já anonimizado. Perfis e links o app extrai no próprio aparelho, antes de
// anonimizar (lib/anonimizar.ts, extrairContatos). Gatilhos também rodam no app.
const b = $input.first().json.body || {};
const texto = typeof b.texto === "string" ? b.texto.trim().slice(0, 8000) : "";
if (!texto) return [{ json: { pular: true, statusCode: 400, body: { erro: "dados_invalidos", detalhes: ["texto: obrigatório"] } } }];

const SISTEMA = `Você recebe o texto extraído por OCR de um print de conversa ou de rede social, enviado por uma mulher que reúne provas de violência digital. O OCR pode ter erros.

Extraia só o que está escrito no texto. Não invente nada: se um dado não aparece, use null.
- data_hora: data e hora da mensagem, em ISO 8601 se der para saber, senão como está escrito.
- ameaca: true se há ameaça de divulgar imagens, de agredir ou de perseguir.
- prazo: o prazo dado pelo autor, como está escrito (por exemplo "até amanhã", "24 horas").
- valor: dinheiro ou coisa pedida em troca (por exemplo "R$ 500 por Pix", "mais fotos").
- resumo: uma frase neutra, sem detalhes íntimos, para a linha do tempo.
- escalar: true se há ameaça de agressão, prazo ou sinal de que a vítima tem menos de 18 anos.`;

const SCHEMA = {
  type: "object",
  properties: {
    data_hora: { anyOf: [{ type: "string" }, { type: "null" }] },
    ameaca: { type: "boolean" },
    prazo: { anyOf: [{ type: "string" }, { type: "null" }] },
    valor: { anyOf: [{ type: "string" }, { type: "null" }] },
    resumo: { type: "string" },
    escalar: { type: "boolean" },
  },
  required: ["data_hora", "ameaca", "prazo", "valor", "resumo", "escalar"],
  additionalProperties: false,
};

const request = {
  model: "claude-opus-5-5",
  max_tokens: 2000,
  system: SISTEMA,
  messages: [{ role: "user", content: `<print>\n${texto}\n</print>` }],
  output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
  fallbacks: "default",
};
return [{ json: { pular: false, request } }];
