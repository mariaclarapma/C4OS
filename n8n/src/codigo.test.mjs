// Testa o código dos nós Code fora do n8n, simulando $input e require.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PADROES } from "../../lib/gatilhos.ts";

const BASE = fileURLToPath(new URL("../../docs/base-juridica", import.meta.url));
const fsFalso = { readFileSync: (p, enc) => readFileSync(p.replace("/base-juridica", BASE), enc) };
const requireFalso = (m) => { if (m === "fs") return fsFalso; throw new Error(`require(${m}) não permitido`); };

const roda = (arquivo, json) => {
  const fonte = readFileSync(new URL(`./${arquivo}`, import.meta.url), "utf8").replace("/*PADROES*/", JSON.stringify(PADROES));
  return new Function("$input", "require", fonte)({ first: () => ({ json }) }, requireFalso)[0].json;
};

const denuncia = { uf: "DF", tipo_violencia: ["sextorsao"], consentimento: { aprovado_em: "2026-12-05T09:40:00-03:00" } };

// Workflow 4
test("04: denúncia válida passa adiante sem mudar", () => {
  const r = roda("04-valida-envio.js", { body: denuncia });
  assert.equal(r.valido, true);
  assert.deepEqual(r.denuncia, denuncia);
});
test("04: denúncia sem consentimento é barrada", () => {
  const r = roda("04-valida-envio.js", { body: { uf: "DF", tipo_violencia: ["sextorsao"] } });
  assert.equal(r.valido, false);
  assert.match(r.erros.join(), /consentimento/);
});

// Workflow 5
test("05: gera protocolo no formato certo", () => {
  const r = roda("05-gera-protocolo.js", { body: denuncia });
  assert.equal(r.statusCode, 201);
  assert.match(r.body.protocolo, /^DEAM-DF-\d{8}-[A-HJ-NP-Z2-9]{4}$/);
});
test("05: protocolo de outro dia está em análise", () => {
  assert.equal(roda("05-calcula-status.js", { params: { protocolo: "DEAM-DF-20261204-7K3Q" } }).body.status, "em_analise");
});
test("05: texto que não é protocolo dá 404", () => {
  assert.equal(roda("05-calcula-status.js", { params: { protocolo: "abc" } }).statusCode, 404);
});

// Workflow 2
const chat = (mensagens, tipos) => roda("02-prepara-chat.js", { body: { mensagens, tipos } });
test("02: gatilho responde na hora, sem chamar o Claude", () => {
  const r = chat([{ role: "user", content: "Ele disse que tenho até amanhã para pagar" }]);
  assert.equal(r.pular, true);
  assert.equal(r.body.gravidade, "critica");
  assert.equal(r.body.escalar, true);
  assert.deepEqual(r.body.gatilhos, ["prazo"]);
});
test("02: risco de suicídio mostra o CVV", () => {
  const r = chat([{ role: "user", content: "não aguento mais" }]);
  assert.match(r.body.resposta, /188/);
});
test("02: sem mensagem da usuária no fim dá 400", () => {
  assert.equal(chat([{ role: "assistant", content: "Oi" }]).statusCode, 400);
});
test("02: monta o pedido com a base só do tipo do caso", () => {
  const r = chat([{ role: "assistant", content: "Oi" }, { role: "user", content: "Um perfil quer dinheiro para não postar minhas fotos" }], ["sextorsao"]);
  assert.equal(r.pular, false);
  const q = r.request;
  assert.equal(q.model, "claude-opus-5-5");
  assert.equal(q.messages[0].role, "user", "a primeira mensagem precisa ser da usuária");
  assert.equal(q.messages.length, 1);
  assert.match(q.system[0].text, /# Sextorsão/);
  assert.doesNotMatch(q.system[0].text, /# Perseguição/);
  assert.match(q.system[0].text, /# Seus direitos/);
  assert.equal(q.output_config.format.schema.additionalProperties, false);
  assert.equal(q.fallbacks, "default");
  assert.equal("temperature" in q, false);
});
test("02: tipo ainda desconhecido leva a base dos 4 tipos", () => {
  const t = chat([{ role: "user", content: "Preciso de ajuda" }]).request.system[0].text;
  for (const titulo of ["# Sextorsão", "# Perseguição", "# Deepfake", "# Vazamento"]) assert.ok(t.includes(titulo), titulo);
});
test("02: o prompt não pede dados pessoais e não culpa a vítima (RNF05, RN07)", () => {
  const t = chat([{ role: "user", content: "Preciso de ajuda" }]).request.system[0].text;
  assert.match(t, /Não peça nome, CPF, RG, endereço, telefone nem e-mail/);
  assert.match(t, /Nunca escreva coisas como "por que você mandou"/);
  assert.match(t, /Você está em perigo agora\?/);
});
test("02: guarda no máximo as 12 últimas mensagens", () => {
  const muitas = Array.from({ length: 31 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `m${i}` }));
  assert.ok(chat(muitas).request.messages.length <= 12);
});

// Workflow 3
test("03: texto vazio dá 400", () => {
  assert.equal(roda("03-prepara-provas.js", { body: {} }).statusCode, 400);
});
test("03: monta o pedido com o texto do print", () => {
  const q = roda("03-prepara-provas.js", { body: { texto: "Você tem até amanhã para mandar R$ 500" } }).request;
  assert.match(q.messages[0].content, /R\$ 500/);
  assert.deepEqual(q.output_config.format.schema.required, ["data_hora", "ameaca", "prazo", "valor", "resumo", "escalar"]);
});

// Leitura da resposta do Claude
const resposta = (statusCode, body) => roda("le-resposta-claude.js", { statusCode, body });
const msg = (stop_reason, texto) => ({ stop_reason, content: [{ type: "thinking", thinking: "" }, { type: "text", text: texto }] });
test("lê o JSON da resposta", () => {
  const r = resposta(200, msg("end_turn", '{"resposta":"Oi","escalar":false}'));
  assert.deepEqual(r, { statusCode: 200, body: { resposta: "Oi", escalar: false } });
});
test("aceita corpo em texto", () => {
  assert.equal(resposta(200, JSON.stringify(msg("end_turn", '{"a":1}'))).body.a, 1);
});
test("recusa vira 503 para o app seguir sem IA", () => {
  assert.deepEqual(resposta(200, msg("refusal", "")).body, { erro: "ia_indisponivel", motivo: "refusal" });
});
test("erro da API vira 503", () => {
  assert.equal(resposta(529, { type: "error" }).body.motivo, "http_529");
});
test("JSON quebrado vira 503", () => {
  assert.equal(resposta(200, msg("end_turn", "{quebrado")).body.motivo, "json_invalido");
});
