// Consulta de status sem banco: tudo sai do próprio protocolo.
const protocolo = String(($input.first().json.params || {}).protocolo || "").toUpperCase();
const m = protocolo.match(/^DEAM-([A-Z]{2})-(\d{8})-([A-HJ-NP-Z2-9]{4})$/);
if (!m) return [{ json: { statusCode: 404, body: { erro: "protocolo_nao_encontrado" } } }];

const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" })
  .format(new Date()).replace(/-/g, "");
// No dia do envio: recebida. A partir do dia seguinte: em_analise.
const status = m[2] < hoje ? "em_analise" : "recebida";
return [{ json: { statusCode: 200, body: { protocolo, status } } }];
