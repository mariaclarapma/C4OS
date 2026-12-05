import { test } from "node:test";
import assert from "node:assert/strict";
import { anonimizar, extrairContatos } from "./anonimizar.ts";

test("extrairContatos pega perfis e links, sem repetir e sem e-mail", () => {
  const texto = "Oi, aqui é @perfil_falso. Veja https://x.com/abc e www.site.com.br/p. Fala com @perfil_falso ou ana@gmail.com";
  assert.deepEqual(extrairContatos(texto), {
    perfis: ["@perfil_falso"],
    links: ["https://x.com/abc", "www.site.com.br/p"],
  });
});

const casos: Array<[string, string, string[]?]> = [
  ["Meu e-mail é ana.souza@gmail.com", "Meu e-mail é [EMAIL]"],
  ["Ele postou em https://instagram.com/p/abc123 ontem", "Ele postou em [LINK] ontem"],
  ["O perfil @perfil_falso.2 me mandou mensagem", "O perfil [PERFIL] me mandou mensagem"],
  ["Meu CPF é 123.456.789-09", "Meu CPF é [CPF]"],
  ["Ele ligou do (61) 99999-8888", "Ele ligou do [TELEFONE]"],
  ["Número dele: +55 11 98765-4321", "Número dele: [TELEFONE]"],
  ["Mandou do 61999998888 de madrugada", "Mandou do [TELEFONE] de madrugada"],
  ["Oi, me chamo Ana Clara da Silva e preciso de ajuda", "Oi, me chamo [NOME] e preciso de ajuda"],
  ["O agressor se chama Carlos Eduardo", "O agressor se chama [NOME]"],
  ["O Rafael postou minhas fotos", "O [NOME] postou minhas fotos", ["Rafael"]],
  ["rafael disse que vai postar", "[NOME] disse que vai postar", ["Rafael"]],
  ["Veja www.site.com/post. Depois me diz", "Veja [LINK]. Depois me diz"],
  ["Exige um Pix em 24 horas", "Exige um Pix em 24 horas"],
  ["Aconteceu em 05/12/2026 entre 2024 e 2025", "Aconteceu em 05/12/2026 entre 2024 e 2025"],
  ["Ele tem 3 prints e mandou para 15 pessoas", "Ele tem 3 prints e mandou para 15 pessoas"],
];

for (const [entrada, esperado, nomes] of casos) {
  test(entrada, () => {
    assert.equal(anonimizar(entrada, nomes), esperado);
  });
}

test("e-mail não vira [PERFIL]", () => {
  assert.equal(anonimizar("fale com joana@empresa.com.br ou @joana"), "fale com [EMAIL] ou [PERFIL]");
});

test("nome conhecido não troca pedaço de outra palavra", () => {
  assert.equal(anonimizar("Ana mandou a análise", ["Ana"]), "[NOME] mandou a análise");
});
