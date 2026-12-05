# Escudo — Documento técnico de tecnologias do MVP

Versão de 5 de dezembro de 2026. Versão editável: [documento no Claude](https://claude.ai/artifact/DnBCboyXHDRCcXDvVv8LCH).

## Resumo da stack

O Escudo cabe em três peças: uma PWA em Next.js que faz quase tudo no celular, um n8n que conversa com o Gemini e uma delegacia simulada no próprio n8n. Tudo o que é sensível (provas, hashes, PDF, OCR, dados do caso) fica no aparelho. O servidor só repassa texto anonimizado ao modelo e o relatório aprovado à delegacia, sem gravar nada.

Três critérios guiaram cada escolha, nesta ordem: privacidade da vítima, acessibilidade (WCAG 2.2 AA, Libras, leitor de tela) e o caminho mais simples para uma demo de hackathon.

| Camada | Tecnologia recomendada | Por quê | Alternativa |
| --- | --- | --- | --- |
| App | Next.js (App Router) + Tailwind, como PWA | Uma base só para app, páginas públicas e proxy; instalável sem loja | Vite + React (sem rotas de servidor) |
| Offline | Service worker escrito à mão (cache de 3 rotas) | Ajuda, "Seus direitos" e cartilha offline com ~40 linhas | Serwist, se o cache crescer |
| Dados no aparelho | IndexedDB com Dexie + WebCrypto (AES-GCM) | Caso cifrado sem servidor; API nativa do navegador | localStorage (sem cifra, não recomendado) |
| Hash das provas | WebCrypto `crypto.subtle.digest('SHA-256')` | Nativo, confere com `sha256sum` | — |
| OCR dos prints | Tesseract.js (português) no navegador | A imagem nunca sai do aparelho | OCR na nuvem (descartado: tira a imagem do aparelho) |
| Relatório | pdf-lib no navegador + versão HTML acessível | pdf-lib não gera PDF com tags; o HTML cobre o leitor de tela | Impressão do navegador para PDF |
| Orquestração | n8n self-hosted | Workflows visuais, bons para mostrar à banca | Rotas do Next.js chamando o Gemini direto |
| Modelo | Gemini, plano pago (sem uso dos dados para treino) | Nós nativos no n8n; o plano gratuito pode usar os dados | Outro provedor com contrato sem retenção |
| Base jurídica | Markdown no repositório, enviado por tipo de caso no prompt | Base pequena (4 tipos): sem banco vetorial na demo | Qdrant + RAG, quando a base crescer |
| Libras | VLibras (widget gov.br) | Exigência da LBI, gratuito | Vídeos gravados (RF48) |
| Voz | Web Speech API com consentimento próprio | Funciona hoje no Chrome Android | STT no aparelho (Whisper em WASM), mais lento |
| Infra | 1 VM + Docker Compose + Caddy (HTTPS) | Sobe em uma tarde, um lugar só para auditar | Vercel para o front + VM para o n8n |

## Arquitetura

Provas e dados do caso ficam no celular. Só texto anonimizado e o relatório aprovado passam pela VM, sem gravação.

```mermaid
flowchart LR
  subgraph Celular["Celular (PWA)"]
    T["Telas e saída rápida<br/>Next.js, VLibras, voz"]
    G["Gatilhos e árvore fixa<br/>funcionam sem rede"]
    P["Provas no aparelho<br/>OCR, SHA-256, PDF e HTML"]
    C["Caso cifrado<br/>IndexedDB + AES-GCM"]
  end
  subgraph VM["VM (Docker Compose)"]
    CA["Caddy (HTTPS)<br/>único ponto aberto"]
    PX["Proxy Next.js<br/>esconde chaves, não grava"]
    N["n8n<br/>2 chat · 3 provas<br/>4 envio · 5 delegacia simulada"]
  end
  GE["Gemini (plano pago)<br/>sem uso para treino"]
  PC["Polícia Civil da UF<br/>só com convênio (real)"]
  T --> CA --> PX --> N
  N --> GE
  N -.-> PC
```

Seta cheia: usada na demo. Tracejada: versão real; na demo, o workflow 4 chama o 5 dentro do n8n. Imagens nunca saem do celular: o OCR roda no aparelho e só o texto segue, com consentimento.

## Front-end e PWA

Next.js com App Router e Tailwind é a base de tudo o que a usuária vê. As rotas de API do mesmo projeto servem de proxy para o n8n, escondendo URLs e chaves dos webhooks.

**Instalação e modo discreto (RF51).** O nome e o ícone da PWA vêm do manifesto e ficam fixos no momento da instalação. A solução mais simples é o manifesto ser sempre neutro (`app/manifest.ts` com nome "Notas" e ícone genérico). Assim não há escolha a fazer antes de instalar, e o título da aba também fica neutro.

**Offline (RNF15).** Um `public/sw.js` escrito à mão guarda em cache três rotas: ajuda imediata, "Seus direitos" e cartilha. Os textos dessas telas são estáticos, gerados no build a partir da base jurídica em Markdown.

**Saída rápida (RF50).** Um botão fixo em todas as rotas e um ouvinte de teclado para Esc duas vezes chamam `location.replace()` para um site neutro (ex.: previsão do tempo).

- `replace` troca só a entrada atual do histórico. As outras telas do Escudo continuam no histórico do navegador.
- Para reduzir isso, o app usa uma rota única com estado interno (sem mudar a URL a cada tela) e dá a dica de usar aba anônima na primeira tela.
- O critério de aceite fica: "voltar não reabre a tela em que ela estava".

**Tela de ajuda (RF29).** Links `tel:190`, `tel:180`, `tel:188` e links para SaferNet e DEAM, com o 190 primeiro em caso de risco (RN05). O app nunca disca sozinho (RF30).

**Componentes acessíveis.** HTML semântico primeiro, ARIA só onde falta. Botões com no mínimo 24×24 px e foco sempre visível. Nenhuma biblioteca de UI é necessária; se a equipe quiser, o Radix UI entrega diálogos e menus já acessíveis.

## Dados no aparelho e provas

Todo o caso vive no IndexedDB do navegador, cifrado com AES-GCM pela WebCrypto. Não há banco de dados do Escudo no servidor.

**Armazenamento (RF07, RNF02).** O Dexie simplifica o IndexedDB. Cada registro (conversa, provas, linha do tempo, protocolo) é cifrado antes de gravar, com um IV novo a cada gravação.

**De onde vem a chave.** Esta é a decisão que define quanto a cifra protege de verdade:

| Opção | Como funciona | Protege contra |
| --- | --- | --- |
| Chave não exportável no IndexedDB (padrão) | `generateKey` com `extractable: false`, guardada junto dos dados | Leitura dos arquivos do navegador fora do app; não protege quem abre o app no celular desbloqueado |
| Chave derivada do PIN (RF53) | PBKDF2 sobre o PIN de 4 dígitos, a cada abertura | Também quem abre o app sem saber o PIN; PIN esquecido significa caso perdido |

Recomendação para a demo: chave não exportável por padrão e PIN como opcional. Na banca, é honesto dizer que só o PIN protege contra o agressor com acesso ao celular.

**Apagar tudo (RF52).** `db.delete()` no Dexie, limpeza do cache do service worker e do `localStorage`. O aviso de confirmação diz que uma denúncia já enviada à delegacia não é desfeita.

**Hash das provas (RF23).** `crypto.subtle.digest('SHA-256', bytes)` sobre o arquivo original, com data e hora da inclusão. O resultado em hexadecimal confere com `sha256sum` no terminal, o que é um bom momento de demo.

**OCR e detecção de provas (RF60).** O Tesseract.js roda em um Web Worker com o modelo de português. Só o texto extraído segue para o n8n, com consentimento, depois da remoção de nomes, telefones, e-mails e @. Cuidados:

- O modelo de idioma é baixado na primeira vez. Ele deve ficar no cache do service worker para não depender de conexão na demo.
- Prints de baixa qualidade geram texto ruim. Por isso nada entra na linha do tempo sem a usuária confirmar.
- No fluxo de menor (RN06), o seletor de arquivo e o OCR ficam desligados.

**Relatório (RF26, RF58).** O pdf-lib monta o PDF no aparelho: resumo para a delegacia na primeira página, linha do tempo, lista de provas com hash e enquadramento sugerido, sem imagens íntimas (RN13). O pdf-lib não gera PDF com tags, então o mesmo conteúdo também sai como página HTML acessível, que a Joana lê com o leitor de tela. O critério de aceite da RF26 precisa dizer isso.

## IA e orquestração

A triagem nunca depende só do modelo: regras fixas detectam os gatilhos, uma árvore de perguntas fixas garante o fluxo sem IA, e o Gemini só acolhe, classifica e explica com textos da base curada.

**Camadas da triagem, da mais confiável para a menos:**

1. **Regras por palavra-chave (no app e no n8n).** Uma lista de expressões para cada gatilho da RN04 (ameaça, menor, suicídio, prazo, agressor com acesso). Roda no navegador antes de qualquer chamada, então a tela de ajuda abre mesmo sem rede. Na dúvida, escala.
2. **Árvore de perguntas fixas (RNF16).** Um JSON versionado com as perguntas, as opções e o tipo e a gravidade que cada caminho dá. É o primeiro item a implementar: a demo funciona inteira só com ela.
3. **Gemini via n8n.** Melhora o acolhimento, entende relatos livres e escreve o resumo. Se a chamada falhar ou demorar mais de 8 s, o app volta para a árvore.

**n8n.** Self-hosted em Docker. Os nós usados já existem no n8n: Webhook, Code, AI Agent, Google Gemini Chat Model, Structured Output Parser, Information Extractor e Respond to Webhook. O workflow de chat devolve sempre o mesmo JSON: `resposta`, `tipos`, `gravidade`, `escalonar` e `fontes`.

**Gemini.** Use o plano pago da API do Gemini ou o Vertex AI: no plano gratuito, os termos do Google permitem usar o conteúdo para melhorar os produtos. Um modelo da linha Flash basta e responde rápido o suficiente para a RNF10 (primeira palavra em até 3 s). Conferir os termos vigentes antes do pitch.

**Base jurídica sem banco vetorial na demo.** A base cobre 4 tipos de caso e cabe com folga no contexto do modelo. O mais simples é o workflow carregar os Markdown do tipo detectado e colocá-los no prompt, com a instrução de responder só com eles e citar a fonte. Isso também reduz o risco de o modelo inventar artigo de lei.

| | Base no prompt (recomendado) | RAG com Qdrant |
| --- | --- | --- |
| Peças a mais | Nenhuma | Qdrant, embeddings, workflow de ingestão |
| Controle do que o modelo lê | Total: o texto inteiro do tipo | Depende da busca acertar os trechos |
| Quando vale a pena | Até algumas dezenas de páginas | Base grande: cartilha completa, canais das 27 UFs, jurisprudência |

**Anonimização (RNF03).** Uma função no app troca nomes, telefones, e-mails, @, CPF e links de perfil por marcadores (`[NOME]`, `[TELEFONE]`) antes de enviar. A conversa não fica guardada no servidor: o app manda o histórico recente a cada chamada.

**Frases proibidas (RN07).** A lista entra no prompt do sistema e num teste automático que roda os roteiros de conversa e procura as frases na resposta.

## Acessibilidade

A acessibilidade sai quase toda de HTML bem feito. As tecnologias extras são três: VLibras, voz e testes automáticos.

| Necessidade | Tecnologia | Cuidado |
| --- | --- | --- |
| Libras em todas as telas (RF43) | Widget VLibras do gov.br, carregado no layout raiz | É um script de terceiro: declarar como exceção na RNF04. Traduz mal termos jurídicos, daí os vídeos gravados (RF48) |
| Fala para texto (RF44) | Web Speech API (`SpeechRecognition`) | No Chrome, o áudio vai para os servidores do Google, sem anonimização. Pedir consentimento próprio antes de ligar o microfone e oferecer o texto como padrão |
| Texto para fala (RF44) | `speechSynthesis` do navegador | Usa as vozes do sistema. Algumas vozes "online" do Chrome também mandam o texto para fora: preferir vozes locais |
| Leitor de tela (RF45) | HTML semântico, landmarks, `aria-live="polite"` nas mensagens do chat | Mensagens críticas (tela de ajuda) usam `role="alert"` |
| Teclado e foco (RF46) | Ordem de foco natural, foco visível, foco movido para o título a cada etapa | Botão de saída rápida alcançável pelo primeiro Tab |
| Contraste e fonte (RF47) | Tokens de cor no Tailwind com contraste ≥ 4,5:1; tamanhos em `rem` | Testar o layout a 200% e em 360 px de largura |
| Testes (RNF06) | axe-core com Playwright nos fluxos da demo + Lighthouse | Automático pega cerca de um terço dos problemas: o roteiro manual com NVDA e TalkBack continua obrigatório |

**Alternativa de voz mais privada.** Rodar o Whisper no aparelho (transformers.js ou whisper.cpp em WASM) evita mandar o áudio para fora. Em celulares intermediários fica lento e pesado para baixar, então entra como evolução, não na demo.

## Infraestrutura e segurança

Uma VM pequena com Docker Compose roda tudo o que é servidor: Next.js, n8n e Caddy. O Qdrant só entra se a base passar a usar RAG.

| Serviço | Imagem | Exposto | Observação |
| --- | --- | --- | --- |
| Caddy | `caddy` | 443 (HTTPS automático) | Único ponto aberto à internet |
| Next.js | build próprio (`node`) | Só pela rede interna | App, páginas públicas e proxy |
| n8n | `n8nio/n8n` | Só pela rede interna; editor protegido por senha | Banco SQLite em volume cifrado |
| Qdrant (opcional) | `qdrant/qdrant` | Só pela rede interna | Apenas se a base usar RAG |

**Configuração do n8n para não guardar conversas:**

```
EXECUTIONS_DATA_SAVE_ON_SUCCESS=none
EXECUTIONS_DATA_SAVE_ON_ERROR=none
EXECUTIONS_DATA_SAVE_MANUAL_EXECUTIONS=false
EXECUTIONS_DATA_PRUNE=true
N8N_DIAGNOSTICS_ENABLED=false
```

Sem queue mode. Mesmo assim, os dados passam pelo banco do n8n durante a execução, o que justifica a anonimização feita antes no app.

**Autenticação dos webhooks.** Cada webhook do n8n exige um header secreto (credencial Header Auth). Só as rotas do Next.js conhecem esse segredo, guardado em variável de ambiente. O navegador nunca fala direto com o n8n.

**Logs.** O Next.js e o Caddy registram só método, rota, status e tempo, nunca o corpo das requisições. Sem analytics de terceiros (RNF04).

**Onde hospedar.** Qualquer VM com 2 vCPU e 4 GB de RAM basta para a demo. Uma região no Brasil (ex.: São Paulo) reduz a latência e simplifica a conversa sobre LGPD. Alternativa mais rápida de subir: o front na Vercel e a VM só para o n8n. O custo é ter mais um operador por onde passa o texto do caso.

## Integração com a delegacia

Nenhuma Polícia Civil oferece hoje API pública para receber denúncias. Na demo, a delegacia é um workflow do n8n que imita a API proposta, com o mesmo contrato que um convênio real usaria.

**Workflows envolvidos:**

| Workflow | Gatilho | Nós | Saída |
| --- | --- | --- | --- |
| 4. Envio à delegacia | Webhook chamado pelo proxy, só depois do "Aprovar envio" | Validação do JSON → HTTP Request para a API da UF escolhida | Protocolo devolvido ao app |
| 5. Delegacia simulada | Webhook `POST /v1/denuncias` | Code (gera protocolo) → Respond to Webhook (201) | `{ protocolo, status: "recebida" }` |

**Contrato da API (proposta da seção 10 dos requisitos):**

| Método e rota | O que faz | Na demo |
| --- | --- | --- |
| `POST /v1/denuncias` | Recebe JSON + PDF em multipart | Gera protocolo e devolve 201, sem gravar nada |
| `GET /v1/denuncias/{protocolo}` | Consulta o andamento | Status calculado a partir do protocolo, já que o servidor não guarda nada |
| `GET /v1/canais/{uf}` | Canais e o que cada estado aceita online | JSON estático com as 27 UFs, gerado da base em Markdown |

**Protocolo sem banco.** Como o servidor não guarda dados (RN12), o protocolo pode embutir a data e um sufixo aleatório (ex.: `DEAM-DF-20261205-7K3Q`). A consulta de status na demo devolve "recebida" e, para o pitch, avança para "em análise" após alguns minutos com base na data embutida.

**Aprovação antes de tudo (RN18).** A tela de revisão mostra o que será enviado, com uma caixa por prova. Só o toque em "Aprovar envio" libera a chamada ao proxy. O app guarda no aparelho o evento de aprovação com data e hora e o protocolo recebido (RF59).

**Caminho manual (RF54 a RF56).** Para estados sem convênio, que na prática são todos hoje, o app mostra o canal oficial da UF, a ficha do BO online com botão "copiar" por campo e o passo a passo para anexar o PDF. É esse caminho que funciona de verdade fora da demo, então vale mostrá-lo à banca junto com o envio simulado.

**Versão real.** Convênio com a Polícia Civil de um estado piloto, autenticação por OAuth 2.0 ou mTLS e o formato de dados que ela já usa no BO online.

## Riscos técnicos e ordem de implementação

A demo deve funcionar inteira sem IA e sem rede para as telas críticas. Por isso a ordem começa pelo que não depende do modelo.

**Ordem de implementação:**

1. Esqueleto Next.js + Tailwind, manifesto neutro, layout com saída rápida e botão de ajuda em todas as rotas.
2. Tela de ajuda imediata (190, 180, 188, SaferNet, DEAM; fluxo de menor) e regras de gatilho por palavra-chave.
3. Triagem por árvore fixa em JSON, com consentimento, aviso fixo e resumo do caso.
4. "Seus direitos", mitos e plano de ação, gerados da base jurídica em Markdown; service worker offline.
5. Workflow 5 do n8n (delegacia simulada) e Docker Compose na VM.
6. Provas com SHA-256, linha do tempo, Dexie cifrado, relatório em PDF e HTML, tela de aprovação e workflow 4.
7. Chat com Gemini (workflow 2) por cima da árvore, com anonimização.
8. OCR e detecção de provas (workflow 3), voz, VLibras e testes com axe e leitor de tela.

**Riscos técnicos:**

| Risco | Impacto na demo | Mitigação |
| --- | --- | --- |
| Wi-Fi do evento cai ou a API do Gemini demora | Alto | Árvore fixa e gatilhos no aparelho; ensaiar a demo em modo avião para as telas críticas |
| Gatilho não detectado pelo modelo | Alto | Regras por palavra-chave rodam antes do modelo; na dúvida, escala |
| Modelo inventa artigo de lei | Alto | Base do tipo de caso no prompt e resposta limitada a ela, com fonte |
| Tesseract.js lento ou impreciso no celular | Médio | Modelo de idioma em cache; prints de teste escolhidos antes; confirmação manual |
| PDF sem tags reprova no critério da RF26 | Médio | Versão HTML acessível do relatório e critério ajustado |
| Voz manda áudio ao Google | Médio (privacidade) | Consentimento próprio; texto como padrão; Whisper no aparelho como evolução |
| Histórico do navegador revela o app | Médio | Rota única, `location.replace` e dica de aba anônima |

**Alternativas descartadas:**

- **App nativo (React Native, Flutter):** exige loja e instalação visível; fora do escopo.
- **Firebase ou Supabase para guardar o caso:** quebra a regra de nada no servidor (RN01, RN12).
- **OCR e detecção de deepfake na nuvem:** tiram a imagem do aparelho.
- **Qdrant na primeira versão:** mais uma peça para uma base que cabe no prompt; fica para quando a base crescer.
