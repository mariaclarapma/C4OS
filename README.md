# LIVA

Atendimento digital para mulheres vítimas de violência digital: vazamento de imagens íntimas, deepfake, sextorsão e perseguição. A LIVA acolhe, explica em linguagem simples quais leis protegem a vítima e quais direitos ela tem, organiza as provas e encaminha para ajuda humana e para a Delegacia da Mulher.

> **Status:** MVP de hackathon, em construção. O protótipo navegável está publicado em https://mariaclarapma.github.io/LIVA/ (pasta [prototipo/](prototipo/)): ele usa perguntas fixas, sem IA, e guarda o caso no navegador sem cifra. Já existem também o projeto Next.js com as rotas de API e os workflows do n8n com o chat pelo Claude; as telas do app estão em andamento. O que já existe e o que falta está em [TECNOLOGIAS.md](TECNOLOGIAS.md), seção "Situação".

## Em caso de risco imediato

| Situação | Contato |
| --- | --- |
| Risco imediato | **190** (Polícia Militar) |
| Violência contra a mulher | **180** (Central de Atendimento à Mulher) |
| Risco de suicídio | **188** (CVV) |
| Criança ou adolescente envolvido | **Disque 100**, Conselho Tutelar |
| Crimes na internet | [SaferNet Brasil](https://www.safernet.org.br) |

## O que o MVP faz

1. **Acolhe:** conversa sem julgamento, por texto, voz ou Libras, que entende o caso e mede a gravidade.
2. **Explica a lei e os direitos:** diz se o que aconteceu é crime, qual lei se aplica e o que ela pode exigir.
3. **Orienta o próximo passo:** plano de ação, pedidos de remoção por plataforma e relatório de provas.
4. **Encaminha para pessoas:** nos casos graves, leva na hora a 190, 180, SaferNet, DEAM, CVV, Conselho Tutelar ou Disque 100.
5. **Educa:** página pública sobre o problema e cartilha acessível.

## Princípios

- **As provas não saem do celular.** Hash SHA-256, OCR e PDF são feitos no aparelho. O caso fica guardado só no navegador, cifrado (AES-GCM).
- **Nada sem aprovação.** Nenhum pedido, denúncia ou mensagem sai sem a usuária ver o texto e tocar em "Aprovar".
- **O servidor não grava dados do caso.** Ele só repassa texto anonimizado ao modelo de IA e o relatório aprovado à delegacia.
- **Acessível de ponta a ponta.** WCAG 2.2 AA, VLibras, voz, leitor de tela e teclado.
- **Segurança da usuária.** Saída rápida (botão fixo ou Esc duas vezes), nome e ícone neutros na instalação e "apagar tudo".
- **Imagens de menores nunca são processadas nem guardadas.** O fluxo de menor encaminha para Take It Down, Conselho Tutelar, Disque 100 e SaferNet.

## Stack

| Camada | Tecnologia |
| --- | --- |
| App | Next.js (App Router) + Tailwind, como PWA |
| Dados no aparelho | IndexedDB (Dexie) + WebCrypto |
| Provas | Tesseract.js (OCR) e pdf-lib, no navegador |
| Orquestração de IA | n8n self-hosted |
| Modelo | Claude, da Anthropic (`claude-opus-5-5`), pela API: os termos comerciais não usam os dados para treino |
| Acessibilidade | VLibras (só telas sem dados do caso), voz (Whisper no aparelho ou reconhecimento do navegador: decisão em aberto), axe-core |
| Infra | 1 VM com Docker Compose + Caddy (HTTPS) |

Os detalhes, alternativas e riscos de cada escolha estão em [TECNOLOGIAS.md](TECNOLOGIAS.md).

## Arquitetura

```mermaid
flowchart LR
  subgraph Celular["Celular (PWA)"]
    T["Telas, saída rápida,<br/>gatilhos e árvore fixa"]
    P["Provas e caso cifrado<br/>OCR, SHA-256, PDF"]
  end
  subgraph VM["VM (Docker Compose)"]
    CA["Caddy (HTTPS)"] --> PX["Proxy Next.js"] --> N["n8n"]
  end
  T --> CA
  N --> GE["Claude (Anthropic)"]
  N -.-> PC["Polícia Civil<br/>(só com convênio)"]
```

Na demo, a delegacia é simulada por um workflow do n8n (`POST /v1/denuncias`), com o mesmo contrato que um convênio real usaria.

## Ordem de implementação da demo

1. Esqueleto Next.js com PWA, saída rápida e botão de ajuda em todas as telas
2. Tela de ajuda imediata e gatilhos de escalonamento
3. Triagem por árvore de perguntas fixas
4. "Seus direitos", mitos e plano de ação, com funcionamento offline
5. Workflow do n8n da delegacia simulada
6. Provas, linha do tempo, relatório e envio à delegacia com aprovação
7. Chat com o Claude
8. OCR, voz, VLibras e testes de acessibilidade

## Base legal

O produto se apoia principalmente no Decreto 12.976/2026 (remoção de conteúdo íntimo em até 2 horas após a notificação), no Marco Civil da Internet (art. 21), no Código Penal (arts. 147-A, 147-B, 158, 216-B e 218-C), na Lei 15.123/2025, no ECA e no ECA Digital (Lei 15.211/2025), na Lei Maria da Penha, na LGPD e na LBI.

Toda informação jurídica mostrada no app traz a fonte e a data de conferência. As normas devem ser revisadas no [Planalto](https://www.planalto.gov.br) antes de cada versão.

## Documentação

O índice completo, por área e por pessoa, está em [docs/README.md](docs/README.md).

- [docs/requisitos.md](docs/requisitos.md): o que a demo faz
- [TECNOLOGIAS.md](TECNOLOGIAS.md): como ela é construída
- [docs/base-juridica/](docs/base-juridica/): o texto jurídico que o app mostra

## Uso de IA

O produto usa o Claude, da Anthropic, no chat de acolhimento. A equipe também usou IA no desenvolvimento, e tudo passou por revisão humana num pull request. O que foi feito com IA, com qual ferramenta e como foi revisado está em [docs/documentacao-tecnica.md](docs/documentacao-tecnica.md), seção 5.
