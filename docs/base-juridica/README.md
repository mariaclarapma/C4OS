# Base jurídica da LIVA

Esta pasta guarda o texto jurídico que a LIVA mostra às usuárias e que o modelo de IA usa para responder. **O modelo só pode responder com estes textos, nunca com a memória dele** (RN16).

Conferido no Planalto em **05/12/2026**; `direitos.md` e `perseguicao.md` reconferidos em **06/12/2026**. Revisar antes de cada versão e antes do pitch.

## Arquivos

| Arquivo | Conteúdo | Requisito |
| --- | --- | --- |
| [vazamento.md](vazamento.md) | Divulgação de imagem íntima sem consentimento | RF10 |
| [deepfake.md](deepfake.md) | Montagem íntima, inclusive feita com IA | RF10 |
| [sextorsao.md](sextorsao.md) | Chantagem com imagens íntimas | RF10, RN09 |
| [perseguicao.md](perseguicao.md) | Perseguição on-line e fora da internet | RF10 |
| [direitos.md](direitos.md) | O que a vítima pode exigir e como | RF11 |
| [mitos.md](mitos.md) | Mitos e verdades | RF12 |

## Regras para escrever e usar estes textos

1. **Linguagem simples.** Frases curtas, voz ativa, uma ideia por frase (RNF07).
2. **Enquadramento é sugestão.** Todo crime citado vem com o aviso de que é uma sugestão, não um parecer (RN08). Quem decide o enquadramento é a polícia, o Ministério Público e a Justiça.
3. **Fonte e data em tudo.** Cada afirmação aponta o artigo e o link do Planalto (RN16).
4. **Nunca culpar a vítima** (RN07).
5. **"A conferir"** marca o que não foi lido no texto oficial. O app não deve mostrar esses trechos como certos até alguém conferir.

## Aviso que acompanha todo texto jurídico no app

> A LIVA orienta e organiza. Ela não substitui advogada, Defensoria Pública nem polícia. Os crimes indicados são sugestões para ajudar você a conversar com quem pode agir.

## Fontes conferidas

| Norma | Artigos usados | Link |
| --- | --- | --- |
| Decreto 12.976/2026 (proteção de mulheres na internet) | arts. 3º, 5º, 6º, 7º, 12, 14 | [Planalto][dec] |
| Código Penal (texto compilado) | arts. 103, 147-A, 147-B, 158, 216-B, 218-C, 225 | [Planalto][cp] |
| Lei 15.123/2025 (IA na violência psicológica) | art. 2º | [Planalto][l15123] |
| Marco Civil da Internet, Lei 12.965/2014 | arts. 19 e 21 | [Planalto][mci] |
| Lei Maria da Penha, Lei 11.340/2006 | arts. 5º, 7º, 10-A, 12, 18, 19, 22, 28 | [Planalto][lmp] |
| LGPD, Lei 13.709/2018 | arts. 5º e 18 | [Planalto][lgpd] |
| Lei Brasileira de Inclusão, Lei 13.146/2015 | arts. 3º, 9º, 79 e 80 | [Planalto][lbi] |
| ECA Digital, Lei 15.211/2025 | arts. 27, 29 e 41-A | [Planalto][l15211] |
| ECA, Lei 8.069/1990 | arts. 241-A e 241-B | [Planalto][eca] |
| Ligue 180 (Ministério das Mulheres) | WhatsApp e horário de atendimento | [gov.br][l180] |

## Pontos em aberto

- **Registro de BO on-line e em qualquer delegacia:** é orientação prática; depende de cada estado (ver `docs/contatos.md`, issue da Larissa).
- **STF, Tema 987 (Marco Civil, art. 19):** a página do Planalto não traz anotação sobre a decisão. Os textos desta base usam o Decreto 12.976/2026 e o art. 21 do Marco Civil, que não dependem dela.
- **Regulamentação da ANPD:** os prazos de 6 h e 24 h do Decreto 12.976/2026 valem até a ANPD regulamentar (art. 12). Conferir antes do pitch se já saiu regulamentação.

[dec]: https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/D12976.htm
[cp]: https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm
[l15123]: https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15123.htm
[mci]: https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm
[lmp]: https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2006/lei/l11340.htm
[lgpd]: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
[lbi]: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13146.htm
[l15211]: https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm
[eca]: https://www.planalto.gov.br/ccivil_03/leis/l8069.htm
[l180]: https://www.gov.br/mulheres/pt-br/ligue180
