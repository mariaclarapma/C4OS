import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PADROES, detectarGatilhos } from "./gatilhos.ts";

// As frases de teste e as expressões vêm de docs/triagem.md, a fonte da equipe.
const md = readFileSync(new URL("../docs/triagem.md", import.meta.url), "utf8");

test("as expressões do código são as mesmas de docs/triagem.md", () => {
  const doDoc = JSON.parse(md.split("```json")[1].split("```")[0]);
  assert.deepEqual(PADROES, doDoc);
});

const frases: Array<[string, string]> = [];
for (const linha of md.split("\n")) {
  const m = linha.match(/^\| `(\w+)` \| (.*?) \|/);
  if (!m || !(m[1] in PADROES)) continue;
  for (const f of m[2].split("<br>")) frases.push([m[1], f.replace(/^\d+\.\s*"/, "").replace(/"$/, "")]);
}

test("25 frases de teste, 5 por gatilho", () => {
  assert.equal(frases.length, 25);
});

for (const [gatilho, frase] of frases) {
  test(`${gatilho}: ${frase}`, () => {
    assert.ok(detectarGatilhos(frase).includes(gatilho as never), `não disparou: ${detectarGatilhos(frase)}`);
  });
}

const negativas = md
  .split("não devem disparar nada")[1]
  .split("**Limite")[0]
  .match(/^\d+\. ".*"$/gm)!
  .map((f) => f.replace(/^\d+\. "/, "").replace(/"$/, ""));

test("5 frases que não devem disparar", () => {
  assert.equal(negativas.length, 5);
  for (const f of negativas) assert.deepEqual(detectarGatilhos(f), [], f);
});

test("funciona com ou sem acento e em maiúsculas", () => {
  assert.deepEqual(detectarGatilhos("NAO AGUENTO MAIS"), ["suicidio"]);
  assert.deepEqual(detectarGatilhos("tenho até amanhã"), ["prazo"]);
});

test("o protótipo usa os mesmos gatilhos do app", async () => {
  const caso = await import("../prototipo/js/caso.js");
  assert.deepEqual(caso.PADROES, PADROES);
  assert.equal(caso.gatilho("me mandou pedir Pix de 2 mil reais em 24 horas"), "perigo");
  assert.equal(caso.gatilho("NÃO AGUENTO MAIS"), "crise");
  assert.equal(caso.gatilho("Vazaram minhas fotos num grupo"), null);
});

test("mais de um gatilho na mesma frase", () => {
  assert.deepEqual(detectarGatilhos("Ele sabe onde eu moro e disse que vai me matar até amanhã"), ["ameaca", "acesso", "prazo"]);
});
