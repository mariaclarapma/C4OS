# Documentação da LIVA

Índice de tudo o que a equipe escreveu, por área. Atualizado em 05/12/2026.

**Comece por aqui:** [requisitos.md](requisitos.md) diz o que a demo faz; [../TECNOLOGIAS.md](../TECNOLOGIAS.md) diz como.

## Produto e requisitos · Maria

| Arquivo | O que tem | Issue | Situação |
| --- | --- | --- | --- |
| [documentacao-tecnica.md](documentacao-tecnica.md) | Documentação técnica do hackathon: ficha de solução (Anexo I), persona Mariana, acessibilidade, arquitetura, uso de IA, privacidade e fontes | — | Pronto |
| [requisitos.md](requisitos.md) | Requisitos do MVP, correções da revisão, decisões de escopo e o que fica fora da demo | #1 | Pronto |
| [triagem.md](triagem.md) | Árvore de perguntas fixas, frases-gatilho testadas, acolhimento e frases proibidas | #3 | Pronto |
| [api/openapi.yaml](api/openapi.yaml) | Contrato da API da delegacia simulada | #4 | Pronto |
| [../n8n/](../n8n/) | Workflow 5 (delegacia simulada) e como testar | #4 | Falta o teste com `curl` no n8n rodando |

## Base jurídica · Maria

Texto que o app mostra e que o Claude usa. Conferido no Planalto em 05/12/2026. Issue #2, pronto.

| Arquivo | O que tem |
| --- | --- |
| [base-juridica/README.md](base-juridica/README.md) | Regras de uso, aviso padrão, fontes e pontos a conferir |
| [base-juridica/vazamento.md](base-juridica/vazamento.md) | Vazamento de imagens íntimas |
| [base-juridica/deepfake.md](base-juridica/deepfake.md) | Deepfake e montagem íntima |
| [base-juridica/sextorsao.md](base-juridica/sextorsao.md) | Sextorsão |
| [base-juridica/perseguicao.md](base-juridica/perseguicao.md) | Perseguição |
| [base-juridica/direitos.md](base-juridica/direitos.md) | Os 6 direitos e o caminho para menores de 18 anos |
| [base-juridica/mitos.md](base-juridica/mitos.md) | 10 mitos e verdades |

## Objetivo e problema · Larissa

| Arquivo | O que tem | Issue | Situação |
| --- | --- | --- | --- |
| [problema.md](problema.md) | Texto da página "O problema" e dados com fonte | #6, #7 | Em andamento: faltam links e datas de 3 números, "o que a lei garante", "como a LIVA ajuda" e revisão de linguagem simples |

## Acessibilidade · Ana Clara

| Arquivo | O que tem | Issue | Situação |
| --- | --- | --- | --- |
| [pesquisa/vlibras.md](pesquisa/vlibras.md) | Integração e limites do VLibras | #9 | Pronto (PR #17) |
| [pesquisa/voz.md](pesquisa/voz.md) | Fala para texto e texto para fala | #10 | Pronto (PR #17) |
| [pesquisa/voz-teste-aparelho.html](pesquisa/voz-teste-aparelho.html) | Página para testar a voz no celular | #10 | Pronto (PR #17) |
| [pesquisa/checklist-acessibilidade.md](pesquisa/checklist-acessibilidade.md) | Checklist WCAG 2.2 AA e roteiro com leitor de tela | #11 | Pronto (PR #17) |
| [pesquisa/testes-com-usuarias.md](pesquisa/testes-com-usuarias.md) | Protocolo de teste com pessoa cega e pessoa surda | #12 | Protocolo pronto; sessões ainda não feitas |

## Front-end e pitch · Clarice

Issues #13 a #16 (wireframes, identidade visual, esqueleto Next.js e pitch). Ainda sem arquivos no repositório.

Para construir as telas, ela usa principalmente [triagem.md](triagem.md), [base-juridica/](base-juridica/), [problema.md](problema.md) e [pesquisa/checklist-acessibilidade.md](pesquisa/checklist-acessibilidade.md).
