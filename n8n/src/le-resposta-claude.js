// Workflows 2 e 3: lê a resposta da API da Anthropic. Qualquer problema vira
// 503 "ia_indisponivel", e o app segue sem IA (árvore fixa ou preenchimento manual).
const r = $input.first().json;
const falha = (motivo) => [{ json: { statusCode: 503, body: { erro: "ia_indisponivel", motivo } } }];

if (r.statusCode !== 200) return falha(`http_${r.statusCode}`);
let msg = r.body;
if (typeof msg === "string") {
  try { msg = JSON.parse(msg); } catch (e) { return falha("resposta_invalida"); }
}
// refusal (recusa), max_tokens (cortada) etc.: não usar a resposta
if (!msg || msg.stop_reason !== "end_turn") return falha(msg ? msg.stop_reason : "vazia");

const bloco = (msg.content || []).find(c => c.type === "text");
if (!bloco) return falha("sem_texto");
try {
  return [{ json: { statusCode: 200, body: JSON.parse(bloco.text) } }];
} catch (e) {
  return falha("json_invalido");
}
