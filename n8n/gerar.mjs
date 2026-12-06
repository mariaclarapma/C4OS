// Monta os JSON dos workflows a partir do código em n8n/src/.
// Rodar depois de mudar qualquer arquivo de src/:  node n8n/gerar.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { PADROES } from "../lib/gatilhos.ts";

// \r\n vira \n: no Windows o git entrega os arquivos com CRLF
const src = (f) => readFileSync(new URL(`./src/${f}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
export const codigo = (f) => src(f).replace("/*PADROES*/", JSON.stringify(PADROES, null, 2));

const CRED = {
  app: { httpHeaderAuth: { id: "liva-app-auth", name: "LIVA app (Header Auth)" } },
  delegacia: { httpHeaderAuth: { id: "liva-delegacia-auth", name: "LIVA delegacia (Header Auth)" } },
  anthropic: { httpHeaderAuth: { id: "liva-anthropic-key", name: "Anthropic API (x-api-key)" } },
};
const SEM_EXECUCOES = { executionOrder: "v1", saveDataSuccessExecution: "none", saveDataErrorExecution: "none", saveManualExecutions: false, saveExecutionProgress: false };

let seq = 0;
const id = (wf) => `7d1c0a52-1e0b-4c55-9a0e-${String(wf).padStart(4, "0")}${String(++seq).padStart(8, "0")}`;

const webhook = (wf, name, method, path, cred, pos) => ({
  parameters: { httpMethod: method, path, authentication: "headerAuth", responseMode: "responseNode", options: {} },
  id: id(wf), name, type: "n8n-nodes-base.webhook", typeVersion: 2, position: pos, webhookId: id(wf), credentials: CRED[cred],
});
const code = (wf, name, file, pos) => ({
  parameters: { jsCode: codigo(file) }, id: id(wf), name, type: "n8n-nodes-base.code", typeVersion: 2, position: pos,
});
const responde = (wf, name, pos, body = "={{ $json.body }}", status = "={{ $json.statusCode }}") => ({
  parameters: { respondWith: "json", responseBody: body, options: { responseCode: status } },
  id: id(wf), name, type: "n8n-nodes-base.respondToWebhook", typeVersion: 1.1, position: pos,
});
const se = (wf, name, campo, pos) => ({
  parameters: {
    conditions: {
      options: { caseSensitive: true, leftValue: "", typeValidation: "strict" },
      conditions: [{ id: id(wf), leftValue: `={{ $json.${campo} }}`, rightValue: "", operator: { type: "boolean", operation: "true", singleValue: true } }],
      combinator: "and",
    },
    options: {},
  },
  id: id(wf), name, type: "n8n-nodes-base.if", typeVersion: 2, position: pos,
});
const http = (wf, name, url, cred, body, headers, pos) => ({
  parameters: {
    method: "POST", url, authentication: "genericCredentialType", genericAuthType: "httpHeaderAuth",
    sendHeaders: headers.length > 0, headerParameters: { parameters: headers.map(([n, v]) => ({ name: n, value: v })) },
    sendBody: true, specifyBody: "json", jsonBody: body,
    options: { timeout: 20000, response: { response: { fullResponse: true, neverError: true } } },
  },
  id: id(wf), name, type: "n8n-nodes-base.httpRequest", typeVersion: 4.2, position: pos, credentials: CRED[cred],
});
const liga = (...pares) => {
  const c = {};
  for (const [de, para, saida = 0] of pares) {
    c[de] ??= { main: [] };
    while (c[de].main.length <= saida) c[de].main.push([]);
    c[de].main[saida].push({ node: para, type: "main", index: 0 });
  }
  return c;
};
const salva = (arquivo, name, nodes, connections) =>
  writeFileSync(new URL(`./${arquivo}`, import.meta.url), JSON.stringify({ name, nodes, connections, settings: SEM_EXECUCOES, active: false, pinData: {} }, null, 2) + "\n");

const CLAUDE_URL = "https://api.anthropic.com/v1/messages";
const CLAUDE_HEADERS = [["anthropic-version", "2026-10-21"], ["anthropic-beta", "server-side-fallback-2026-07-01"]];

function workflowClaude(wf, arquivo, nome, path, prepara) {
  seq = 0;
  salva(arquivo, nome, [
    webhook(wf, `POST /${path}`, "POST", path, "app", [0, 0]),
    code(wf, "Prepara pedido", prepara, [220, 0]),
    se(wf, "Já tem resposta?", "pular", [440, 0]),
    http(wf, "Claude", CLAUDE_URL, "anthropic", "={{ JSON.stringify($json.request) }}", CLAUDE_HEADERS, [660, 100]),
    code(wf, "Lê resposta", "le-resposta-claude.js", [880, 100]),
    responde(wf, "Responde", [1100, 0]),
  ], liga(
    [`POST /${path}`, "Prepara pedido"], ["Prepara pedido", "Já tem resposta?"],
    ["Já tem resposta?", "Responde", 0], ["Já tem resposta?", "Claude", 1],
    ["Claude", "Lê resposta"], ["Lê resposta", "Responde"],
  ));
}

workflowClaude(2, "02-chat.json", "02 - Chat de acolhimento (Claude)", "chat", "02-prepara-chat.js");
workflowClaude(3, "03-provas.json", "03 - Detecção de provas (Claude)", "provas", "03-prepara-provas.js");

seq = 0;
salva("04-envio-delegacia.json", "04 - Envio à delegacia", [
  webhook(4, "POST /envio-delegacia", "POST", "envio-delegacia", "app", [0, 0]),
  code(4, "Valida denúncia", "04-valida-envio.js", [220, 0]),
  se(4, "Válida?", "valido", [440, 0]),
  http(4, "Delegacia", "http://localhost:5678/webhook/v1/denuncias", "delegacia", "={{ JSON.stringify($json.denuncia) }}", [], [660, -100]),
  responde(4, "Responde protocolo", [880, -100]),
  responde(4, "Responde erro", [660, 100], '={{ { "erro": "dados_invalidos", "detalhes": $json.erros } }}', "400"),
], liga(
  ["POST /envio-delegacia", "Valida denúncia"], ["Valida denúncia", "Válida?"],
  ["Válida?", "Delegacia", 0], ["Válida?", "Responde erro", 1], ["Delegacia", "Responde protocolo"],
));

seq = 0;
salva("05-delegacia-simulada.json", "05 - Delegacia simulada", [
  webhook(5, "POST /v1/denuncias", "POST", "v1/denuncias", "delegacia", [0, 0]),
  code(5, "Valida e gera protocolo", "05-gera-protocolo.js", [220, 0]),
  responde(5, "Responde POST", [440, 0]),
  webhook(5, "GET /v1/denuncias/:protocolo", "GET", "v1/denuncias/:protocolo", "delegacia", [0, 220]),
  code(5, "Calcula status", "05-calcula-status.js", [220, 220]),
  responde(5, "Responde GET", [440, 220]),
], liga(
  ["POST /v1/denuncias", "Valida e gera protocolo"], ["Valida e gera protocolo", "Responde POST"],
  ["GET /v1/denuncias/:protocolo", "Calcula status"], ["Calcula status", "Responde GET"],
));

console.log("Gerados: 02-chat.json, 03-provas.json, 04-envio-delegacia.json, 05-delegacia-simulada.json");
