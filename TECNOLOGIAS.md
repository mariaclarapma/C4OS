# LIVA — Documento técnico de tecnologias do MVP

Versão de 6 de dezembro de 2026. Versão editável: [documento no Claude](https://claude.ai/artifact/DnBCboyXHDRCcXDvVv8LCH).

## Resumo da stack

A LIVA cabe em três peças: uma PWA em Next.js que faz quase tudo no celular, um n8n que conversa com o Claude, da Anthropic e uma delegacia simulada no próprio n8n. Tudo o que é sensível (provas, hashes, PDF, OCR, dados do caso) fica no aparelho. O servidor só repassa texto anonimizado ao modelo e o relatório aprovado à delegacia, sem gravar nada.

Três critérios guiaram cada escolha, nesta ordem: privacidade da vítima, acessibilidade (WCAG 2.2 AA, Libras, leitor de tela) e o caminho mais simples para uma demo de hackathon.

| Camada | Tecnologia recomendada | Por quê | Alternativa |
| --- | --- | --- | --- |
| App | Next.js (App Router) + Tailwind, como PWA | Uma base só para app, páginas públicas e proxy; instalável sem loja | Vite + React (sem rotas de servidor) |
| Offline | Service worker escrito à mão (cache de 3 rotas) | Ajuda, "Seus direitos" e cartilha offline com ~40 linhas | Serwist, se o cache crescer |
| Dados no aparelho | IndexedDB com Dexie + WebCrypto (AES-GCM) | Caso cifrado sem servidor; API nativa do navegador | localStorage (sem cifra, não recomendado) |
| Hash das provas | WebCrypto `crypto.subtle.digest('SHA-256')` | Nativo, confere com `sha256sum` | — |
| OCR dos prints | Tesseract.js (português) no navegador | A imagem nunca sai do aparelho | OCR na nuvem (descartado: tira a imagem do aparelho) |
| Relatório | pdf-lib no navegador + versão HTML acessível | pdf-lib não gera PDF com tags; o HTML cobre o leitor de tela | Impressão do navegador para PDF |
| Orquestração | n8n self-hosted | Workflows visuais, bons para mostrar à banca | Rotas do Next.js chamando a API da Anthropic direto |
| Modelo | Claude Opus 5.5 (`claude-opus-5-5`), pela API da Anthropic | Os termos comerciais da API não usam os dados para treino; saída estruturada garante o JSON | Outro provedor com contrato sem retenção |
| Base jurídica | Markdown no repositório, enviado por tipo de caso no prompt | Base pequena (4 tipos): sem banco vetorial na demo | Qdrant + RAG, quando a base crescer |
| Libras | VLibras (widget gov.br), **só nas telas sem dados do caso** | Exigência da LBI, gratuito. *Mudou porque o widget envia o texto selecionado a servidores do governo e dados de uso ao PostHog (EUA); ver "Mudanças após a pesquisa de acessibilidade"* | Vídeos gravados em Libras (RF48), que também funcionam offline |
| Voz | **Whisper no aparelho** (WASM), com o texto editável antes de enviar | O áudio nunca sai do celular. *Mudou porque o reconhecimento do Chrome Android só funciona enviando o áudio a um servidor* | Web Speech API do Chrome com consentimento próprio (plano B, só com dados de teste) |
| Infra | 1 VM + Docker Compose + Caddy (HTTPS) | Sobe em uma tarde, um lugar só para auditar | Vercel para o front + VM para o n8n |

## Situação em 6 de dezembro de 2026

Este documento descreve o app planejado. Hoje existem duas peças, e nem tudo o que está acima já foi feito.

| Peça | O que já existe | O que ainda falta |
| --- | --- | --- |
| Protótipo navegável ([prototipo/](prototipo/)), publicado em https://mariaclarapma.github.io/LIVA/ | HTML e JavaScript sem build. Chat com perguntas fixas e gatilhos de risco (os mesmos de `lib/gatilhos.ts`), relatório com SHA-256 de cada arquivo, mapa de atendimento (OpenStreetMap), VLibras, Libras pela câmera (MediaPipe), leitura em voz alta e fala para texto | Não usa o Claude nem o n8n. Guarda o caso no `localStorage`, **sem cifra** (os requisitos pedem IndexedDB cifrado, RNF02). A fala para texto usa o reconhecimento do navegador (`SpeechRecognition`), e não o Whisper; pede consentimento quando o áudio sai do aparelho. Sem OCR. O PDF sai pela impressão do navegador, não pelo pdf-lib |
| App Next.js (raiz do repositório) + n8n | Rotas de API que anonimizam o texto e repassam ao n8n; os 4 workflows do n8n, com o chat pelo Claude | As telas do app; o Next.js no `docker-compose.yml` |

**Voz: decisão ainda divergente.** Este documento escolhe o Whisper no aparelho como padrão (ver "Acessibilidade"). Os [requisitos](docs/requisitos.md) deixam o Whisper fora do MVP, e o protótipo usa o reconhecimento do navegador com consentimento, que envia o áudio ao servidor do navegador. A equipe precisa decidir qual dos dois vale para a demo.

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
  GE["Claude (Anthropic)<br/>sem uso para treino"]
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

- `replace` troca só a entrada atual do histórico. As outras telas da LIVA continuam no histórico do navegador.
- Para reduzir isso, o app usa uma rota única com estado interno (sem mudar a URL a cada tela) e dá a dica de usar aba anônima na primeira tela.
- O critério de aceite fica: "voltar não reabre a tela em que ela estava".

**Tela de ajuda (RF29).** Links `tel:190`, `tel:180`, `tel:188` e links para SaferNet e DEAM, com o 190 primeiro em caso de risco (RN05). O app nunca disca sozinho (RF30).

**Componentes acessíveis.** HTML semântico primeiro, ARIA só onde falta. Botões com no mínimo 24×24 px e foco sempre visível. Nenhuma biblioteca de UI é necessária; se a equipe quiser, o Radix UI entrega diálogos e menus já acessíveis.

## Dados no aparelho e provas

Todo o caso vive no IndexedDB do navegador, cifrado com AES-GCM pela WebCrypto. Não há banco de dados da LIVA no servidor.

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

A triagem nunca depende só do modelo: regras fixas detectam os gatilhos, uma árvore de perguntas fixas garante o fluxo sem IA, e o Claude só acolhe, classifica e explica com textos da base curada.

**Camadas da triagem, da mais confiável para a menos:**

1. **Regras por palavra-chave (no app e no n8n).** Uma lista de expressões para cada gatilho da RN04 (ameaça, menor, suicídio, prazo, agressor com acesso). Roda no navegador antes de qualquer chamada, então a tela de ajuda abre mesmo sem rede. Na dúvida, escala.
2. **Árvore de perguntas fixas (RNF16).** Um JSON versionado com as perguntas, as opções e o tipo e a gravidade que cada caminho dá. É o primeiro item a implementar: a demo funciona inteira só com ela.
3. **Claude via n8n.** Melhora o acolhimento, entende relatos livres e escreve o resumo. Se a chamada falhar ou demorar mais de 20 s, o app volta para a árvore. São 20 s no nó HTTP do n8n que chama o Claude e 20 s na rota do Next.js que chama o n8n (`lib/n8n.ts`).

**n8n.** Self-hosted em Docker. Os nós usados já existem no n8n: Webhook, Code, HTTP Request (para a API da Anthropic) e Respond to Webhook. O workflow de chat devolve sempre o mesmo JSON: `resposta`, `tipos`, `gravidade`, `escalar` e `fontes`.

**Claude (Anthropic).** Modelo `claude-opus-5-5`, chamado pelo nó **HTTP Request** do n8n em `https://api.anthropic.com/v1/messages`. A chave da API fica numa credencial do n8n, e o pedido leva o header `anthropic-version: 2026-10-21`. Pelos termos comerciais da Anthropic, o que é enviado pela API não é usado para treinar modelos, e há retenção zero (ZDR) mediante acordo. Conferir os termos vigentes antes do pitch.

- **Saída estruturada:** `output_config.format` com `type: "json_schema"` garante a resposta no JSON combinado. Não precisa de nó de parser.
- **Velocidade:** `output_config.effort: "low"` no chat, para a primeira palavra sair rápido (RNF10). Nesse modelo o raciocínio não pode ser desligado; o esforço é o controle.
- **Recusa:** em assunto sensível, o modelo pode recusar (`stop_reason: "refusal"`). O pedido usa `fallbacks: "default"` com o header `anthropic-beta: server-side-fallback-2026-07-01`, que tenta outro modelo. Se ainda vier recusa, o app volta para a árvore fixa.
- **Não mandar `temperature`:** nessa versão da API, dá erro 400.
- **Por que HTTP Request e não o nó de chat pronto:** ele deixa controlar todos os campos acima.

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
| Libras nas telas públicas (RF43) | Widget VLibras do gov.br, carregado só no layout das rotas públicas (cartilha, direitos, leis, ajuda), **não** no layout raiz | É um script de terceiro: declarar como exceção na RNF04. Não carregar onde há dados do caso. **Mudou porque** o widget manda o texto clicado ou selecionado ao servidor de tradução e não tem como ignorar um trecho da página. Para as telas do caso, usar os vídeos gravados (RF48) |
| Fala para texto (RF44) | **Whisper no aparelho** (modelo multilíngue quantizado, em Web Worker); transcrição editável antes de enviar | Áudio fica no celular. Download único de ≈ 41 MB (tiny) ou ≈ 77 MB (base). Plano B: `SpeechRecognition` do Chrome, com consentimento próprio, só com dados de teste. **Mudou porque** o Chrome Android não permite reconhecer no aparelho (`processLocally` não existe lá) |
| Texto para fala (RF44) | `speechSynthesis` do navegador, **só com voz `localService === true`** | Sem voz local em português, a opção de ouvir some e fica o texto. Nunca automático, para não falar por cima do leitor de tela. Confirmar no celular da demo, em modo avião: o Chrome Android não devolve a lista real de vozes |
| Leitor de tela (RF45) | HTML semântico, landmarks, `aria-live="polite"` nas mensagens do chat | Mensagens críticas (tela de ajuda) usam `role="alert"` |
| Teclado e foco (RF46) | Ordem de foco natural, foco visível, foco movido para o título a cada etapa | Botão de saída rápida alcançável pelo primeiro Tab |
| Contraste e fonte (RF47) | Tokens de cor no Tailwind com contraste ≥ 4,5:1; tamanhos em `rem` | Testar o layout a 200% e a **320 px** de largura. **Mudou porque** o critério oficial de reflow (WCAG 1.4.10) é 320 px, não 360 |
| Testes (RNF06) | axe-core com Playwright nos fluxos da demo + Lighthouse | Automático pega cerca de um terço dos problemas: o roteiro manual com NVDA e TalkBack continua obrigatório. No axe-core 4.14.1 só uma regra cobre o WCAG 2.2 AA (`target-size`); foco não encoberto, arrastar, ajuda consistente e autenticação acessível só se verificam à mão. Checklist e roteiro em `docs/pesquisa/checklist-acessibilidade.md` |

**Voz no aparelho (Whisper).** Rodar o Whisper no aparelho (transformers.js ou whisper.cpp em WASM) evita mandar o áudio para fora, e passa a ser o caminho padrão da demo.

*Mudou porque:* antes o texto tratava o Whisper como evolução futura, por ser "lento e pesado". A pesquisa (`docs/pesquisa/voz.md`) mostrou que o reconhecimento do Chrome Android **só funciona enviando o áudio a um servidor**, o que quebra o princípio de que o caso não sai do celular. O peso do download foi medido: ≈ 41 MB (tiny) a ≈ 77 MB (base), uma vez só, no Wi-Fi.

O que ainda **não** se sabe, e decide o plano B: a velocidade num celular comum **não foi medida** (não achei medição confiável). Regra antes da demo: se uma frase de 10 s levar mais de 10 s para transcrever no celular da demo, usar o plano B com consentimento e só dados de teste. A página `docs/pesquisa/voz-teste-aparelho.html` faz os testes no aparelho.

Precisão em português (artigo do Whisper, taxa de erro de palavras em voz de voluntários): tiny 35,2%, base 23,7%. Por isso o texto transcrito é sempre mostrado e **editável antes de enviar**.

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

**Logs.** O Next.js e o Caddy registram só método, rota, status e tempo, nunca o corpo das requisições. Sem analytics de terceiros (RNF04), **com uma exceção declarada: o widget VLibras**, que carrega scripts do jsDelivr e envia métricas de uso ao PostHog (EUA); ver "Mudanças após a pesquisa de acessibilidade". *Esta ressalva foi acrescentada porque a frase anterior ficaria falsa assim que o VLibras entrasse.*

**Onde hospedar.** Qualquer VM com 2 vCPU e 4 GB de RAM basta para a demo. Uma região no Brasil (ex.: São Paulo) reduz a latência e simplifica a conversa sobre LGPD. Alternativa mais rápida de subir: o front na Vercel e a VM só para o n8n. O custo é ter mais um operador por onde passa o texto do caso.

## Integração com a delegacia

Nenhuma Polícia Civil oferece hoje API pública para receber denúncias. Na demo, a delegacia é um workflow do n8n que imita a API proposta, com o mesmo contrato que um convênio real usaria.

**Workflows envolvidos:**

| Workflow | Gatilho | Nós | Saída |
| --- | --- | --- | --- |
| 4. Envio à delegacia | Webhook chamado pelo proxy, só depois do "Aprovar envio" | Validação do JSON → HTTP Request para a API da UF escolhida | Protocolo devolvido ao app |
| 5. Delegacia simulada | Webhooks `POST /v1/denuncias` e `GET /v1/denuncias/{protocolo}` | Code (valida e gera protocolo) → Respond to Webhook (201) | `{ protocolo, status: "recebida" }` |

**Contrato da API (proposta da seção 10 dos requisitos):**

| Método e rota | O que faz | Na demo |
| --- | --- | --- |
| `POST /v1/denuncias` | Recebe o relatório (na versão real, JSON + PDF em multipart) | Recebe só o JSON, gera protocolo e devolve 201, sem gravar nada |
| `GET /v1/denuncias/{protocolo}` | Consulta o andamento | Status calculado a partir do protocolo, já que o servidor não guarda nada |
| `GET /v1/canais/{uf}` | Canais e o que cada estado aceita online | JSON estático com as 27 UFs, gerado da base em Markdown |

**Protocolo sem banco.** Como o servidor não guarda dados (RN12), o protocolo pode embutir a data e um sufixo aleatório (ex.: `DEAM-DF-20261205-7K3Q`). A consulta de status na demo devolve "recebida" no dia do envio e "em análise" a partir do dia seguinte, com base na data embutida. Workflow pronto em [n8n/05-delegacia-simulada.json](n8n/05-delegacia-simulada.json); contrato em [docs/api/openapi.yaml](docs/api/openapi.yaml).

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
7. Chat com o Claude (workflow 2) por cima da árvore, com anonimização.
8. OCR e detecção de provas (workflow 3), voz, VLibras e testes com axe e leitor de tela.

**Riscos técnicos:**

| Risco | Impacto na demo | Mitigação |
| --- | --- | --- |
| Wi-Fi do evento cai ou a API da Anthropic demora | Alto | Árvore fixa e gatilhos no aparelho; ensaiar a demo em modo avião para as telas críticas |
| Gatilho não detectado pelo modelo | Alto | Regras por palavra-chave rodam antes do modelo; na dúvida, escala |
| Modelo inventa artigo de lei | Alto | Base do tipo de caso no prompt e resposta limitada a ela, com fonte |
| Tesseract.js lento ou impreciso no celular | Médio | Modelo de idioma em cache; prints de teste escolhidos antes; confirmação manual |
| PDF sem tags reprova no critério da RF26 | Médio | Versão HTML acessível do relatório e critério ajustado |
| Whisper lento ou impreciso no celular da demo | Médio | Medir antes da demo (frase de 10 s ≤ 10 s); transcrição editável; plano B com o reconhecimento do Chrome, só com dados de teste e consentimento. *Substitui o risco "Voz manda áudio ao Google", que deixou de ser o caminho padrão* |
| VLibras fora do ar ou traduzindo mal | Médio | Em teste, o servidor de tradução respondeu erro 500 para texto inédito; "sextorsão" não tem sinal no dicionário. Libras das telas do caso por vídeo gravado (RF48); texto e voz sempre disponíveis |
| Esc duas vezes tira do app quem usa NVDA | Médio | O NVDA usa Esc para sair do modo foco. Contar só dentro de ~1 s e fora de campos de texto; o botão fixo é o caminho principal |
| Histórico do navegador revela o app | Médio | Rota única, `location.replace` e dica de aba anônima |

**Alternativas descartadas:**

- **App nativo (React Native, Flutter):** exige loja e instalação visível; fora do escopo.
- **Firebase ou Supabase para guardar o caso:** quebra a regra de nada no servidor (RN01, RN12).
- **OCR e detecção de deepfake na nuvem:** tiram a imagem do aparelho.
- **Qdrant na primeira versão:** mais uma peça para uma base que cabe no prompt; fica para quando a base crescer.

## Mudanças após a pesquisa de acessibilidade

Em 2026-12-05, a pesquisa de tecnologias de acessibilidade (VLibras, voz e checklist) testou o que este documento só supunha. Estas são as decisões que mudaram, com o motivo e onde está a evidência. Cada mudança também está marcada com "Mudou porque" no ponto do documento onde ela aparece.

| # | Antes | Agora | Por que mudou | Evidência |
| --- | --- | --- | --- | --- |
| 1 | VLibras no layout raiz, em todas as telas | VLibras só nas telas públicas, sem dados do caso | O widget envia ao servidor de tradução o texto que a usuária clica, seleciona ou digita, e não há como ignorar um trecho da página. Numa tela com o relato do caso, um clique poderia mandar esse texto para fora | `docs/pesquisa/vlibras.md`, seção 4 |
| 2 | "Sem analytics de terceiros (RNF04)" | Mesma regra, com **exceção declarada para o VLibras** | O widget carrega o PostHog (EUA): em 7% das cargas envia, sem pedir consentimento, o endereço da página; os demais eventos exigem consentimento. Também carrega scripts do jsDelivr. Por isso o caminho da URL não pode conter dados do caso | `vlibras.md`, seção 4 (texto sugerido para a RNF04) |
| 3 | "Traduz mal termos jurídicos" | "Qualidade não avaliada; 'sextorsão' não tem sinal" | A frase anterior era uma suposição. No teste, o servidor devolveu erro 500 para texto inédito (3 em 5 termos), então a qualidade **não foi medida**. O que é fato: o dicionário não tem sinal para "sextorsão" nem "extorsão" | `vlibras.md`, seção 3 |
| 4 | Voz: Web Speech API como padrão; Whisper como evolução | Whisper no aparelho como padrão; Chrome só como plano B | No Chrome Android o reconhecimento só funciona enviando o áudio a um servidor, e `processLocally` (reconhecer no aparelho) não existe lá. Isso contradiz "as provas não saem do celular" | `docs/pesquisa/voz.md`, seção 1 |
| 5 | Whisper "lento e pesado" | Download medido: ≈ 41 MB (tiny) e ≈ 77 MB (base); velocidade **ainda não medida** | O peso foi medido nos repositórios dos modelos. A velocidade em celular não tem medição confiável: decidir com o teste de 10 s no celular da demo | `voz.md`, seção 3 |
| 6 | `speechSynthesis` "preferir vozes locais" | Só voz `localService === true`; nunca automático | O Chrome Android não devolve a lista real de vozes, então não dá para confiar só na lista. E falar sozinho por cima do leitor de tela atrapalha quem usa NVDA ou TalkBack | `voz.md`, seção 2; `checklist-acessibilidade.md` |
| 7 | Testar o layout a 360 px | Testar a 320 px (e 360) | O critério oficial de reflow (WCAG 1.4.10) é 320 px | `checklist-acessibilidade.md` |
| 8 | "Automático pega cerca de um terço" | Mantido, com a precisão de que o axe só cobre uma regra do WCAG 2.2 AA | No axe-core 4.14.1 só `target-size` tem a marca `wcag22aa`; o resto do que é novo no 2.2 é manual | `checklist-acessibilidade.md`, abertura |

**Pontos novos, sem mudança de decisão anterior** (só riscos adicionados na tabela de riscos): o `Esc` duas vezes pode tirar do app quem usa NVDA (o NVDA usa `Esc` para sair do modo foco); o título neutro "Notas" do modo discreto é uma exceção consciente ao critério 2.4.2; o PIN opcional é um teste cognitivo (critério 3.3.8) e deve permitir colar e usar gerenciador de senhas.

**Ainda aberto, depende de teste ou decisão:** velocidade do Whisper no celular da demo; qualidade das traduções do VLibras (repetir o teste quando o servidor voltar); pessoa surda ou intérprete de Libras validando os termos; escolha entre Whisper tiny e base; o que cobre o RF14 nas telas do caso (vídeos gravados ou só texto e voz); texto do caso da Joana.
