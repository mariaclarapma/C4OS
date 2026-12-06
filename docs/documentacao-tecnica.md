# Liva — Documentação Técnica (Hackathon Conectadas)

5 de dez. de 2026 · @Maria Clara

**Liva. Livre para existir. Segura para conectar.**

## 1. Ficha de solução

Versão para o Anexo I do edital (limite de 1 página). Conferir no PDF do edital a ordem e os títulos exigidos antes de enviar.

**Grupo:** [nome do grupo] · **Integrantes:** [nomes completos]

**Problema.** Cerca de 8,8 milhões de brasileiras (10% das mulheres com 16 anos ou mais) sofreram violência digital em 12 meses, segundo o DataSenado 2025. Muitas não reconhecem a agressão como violência, não sabem quais são seus direitos nem como guardar provas. Para mulheres com deficiência a barreira é maior: em 2024, só 2,9% dos sites brasileiros passaram em todos os testes de acessibilidade (BigDataCorp e Movimento Web para Todos).

**Solução.** A Liva é um atendimento digital acessível que acolhe a mulher sem julgamento, explica em linguagem simples se o que aconteceu é crime e quais direitos ela tem, ajuda a registrar e organizar as provas e gera um relatório para buscar ajuda na Delegacia da Mulher. Nos casos graves, encaminha na hora para 190, Ligue 180, SaferNet ou CVV.

**Público.** Mulheres vítimas ou em risco de violência digital, com foco em mulheres com deficiência intelectual, visual, auditiva e motora. Persona principal: Mariana, 24 anos, com deficiência intelectual, vítima de uma montagem sexual feita com IA.

**Diferencial.** Une acessibilidade, segurança e letramento digital numa só jornada: perguntas guiadas com exemplos e pictogramas, etapas curtas que podem ser pausadas, Libras, voz e leitor de tela. A mulher controla os próprios dados: nada é enviado sem a aprovação dela e imagens íntimas nunca saem do celular.

**Tecnologia.** App web instalável (PWA em Next.js), orquestração com n8n, IA generativa Claude (Anthropic) com a base de conhecimento jurídica curada no prompt, OCR no próprio aparelho e relatório em PDF e HTML acessível. A demo usa apenas dados fictícios.

**Impacto.** Mais mulheres reconhecendo a violência digital e buscando ajuda com provas organizadas, menos desistências no meio do caminho e menos revitimização. Indicadores previstos: jornadas concluídas, relatórios gerados, encaminhamentos feitos e avaliação de compreensão pelas usuárias.

**Viabilidade.** MVP com ferramentas abertas ou de baixo custo, hospedado numa única VM. Partes que dependem de parceria (envio direto à delegacia, atendimento por ONG) são simuladas na demo e têm caminho definido para virar convênio.

**Uso de IA.** Claude (Anthropic) na conversa de acolhimento, na explicação de direitos (com respostas limitadas à base jurídica curada) e na extração de dados dos prints. Claude também no levantamento de requisitos, na documentação e na revisão do projeto. Seedance 2.0 (Davinci) no vídeo de apresentação. Detalhes na seção 5.

## 2. Persona: Mariana

Mariana é fictícia e representa mulheres com deficiência intelectual. Ela orienta as decisões de linguagem, ritmo e formato da Liva.

| Campo | Descrição |
| --- | --- |
| Perfil | 24 anos. Usa redes sociais todos os dias e conversa com amigos por aplicativos de mensagem. Gosta de compartilhar a rotina |
| Deficiência | Intelectual. Tem dificuldade com textos longos, termos jurídicos e orientações com muitas etapas. Prefere explicações diretas, exemplos práticos e tempo para decidir sozinha |
| Situação | Descobre que uma imagem sexual falsa, feita com IA, circula numa rede social com o nome e a aparência dela, e recebe comentários |
| Dúvida inicial | Não sabe se aquilo é brincadeira, montagem ou violência. Na internet encontra textos complexos e orientações diferentes |
| Objetivo | Entender o que aconteceu, sentir-se acolhida, organizar as informações e buscar ajuda com segurança e autonomia |

### Mapa de empatia

| Quadrante | O que aparece |
| --- | --- |
| Pensa e sente | "Será que isso é mesmo uma violência?" · "E se as pessoas acharem que fui eu?" · "Será que alguém vai acreditar em mim?" |
| Vê | Publicações com sua imagem manipulada, comentários de desconhecidos, informações diferentes sobre como denunciar |
| Ouve | Comentários sobre a publicação, opiniões que minimizam a situação, orientações complexas |
| Fala e faz | Procura entender o que houve, pode pedir ajuda a alguém de confiança, busca na internet, pode desistir diante das dificuldades |
| Dores | Não saber por onde começar, medo de exposição e julgamento, dificuldade para registrar, insegurança sobre os próximos passos |
| Ganhos | Ser acolhida sem julgamento, entender direitos, registrar o ocorrido com autonomia, ter um relatório organizado |

### Necessidades e funcionalidades da Liva

| Necessidade da Mariana | Funcionalidade | Requisitos |
| --- | --- | --- |
| Não sabe se sofreu violência | Perguntas guiadas com situações e exemplos ilustrativos; mitos e verdades | RF02, RF10, RF12 |
| Não sabe por onde começar | Jornada em etapas curtas e plano de ação (agora, hoje, nesta semana) | RF06, RF13 |
| Tem dificuldade para escrever | Respostas por opções, pictogramas, voz e campos simplificados | RF01, RF44 |
| Não sabe o que registrar | Checklist acessível de provas e leitura automática dos prints para ela confirmar | RF22, RF60 |
| Tem medo de não ser acreditada | Acolhimento sem julgamento e relatório organizado com hash de cada prova | RF08, RF23, RF26 |
| Não quer depender de terceiros | Controle sobre preenchimento e compartilhamento; nada é enviado sem aprovação | RN02, RN03, RN18 |
| Precisa interromper o processo | Salvamento cifrado no aparelho e retomada; botão de pausa sempre visível | RF07, RF08 |

Os pictogramas precisam ser validados com usuárias com deficiência intelectual antes da versão final. Os IDs de requisito remetem ao [documento de requisitos](requisitos.md).

## 3. Funcionalidades de acessibilidade

A Liva oferece mais de um jeito de entender, comunicar, registrar e decidir, para que cada mulher use o que funciona para ela. A meta técnica é conformidade com a WCAG 2.2 nível AA.

| Deficiência | Funcionalidades | Como verificar na demo |
| --- | --- | --- |
| Cegueira e baixa visão | Compatível com leitores de tela (NVDA, VoiceOver, TalkBack); texto alternativo em todas as imagens e pictogramas; alto contraste e ampliação até 200% sem quebrar a tela; relatório também em HTML acessível | Fazer a jornada completa só com leitor de tela |
| Surdez e deficiência auditiva | Tradução em Libras com VLibras em todas as telas; vídeos com intérprete nos trechos principais; legenda e transcrição em todo áudio e vídeo; canais de ajuda por texto | Conferir VLibras ativo e legendas em 100% das mídias |
| Deficiência motora | Navegação completa por teclado com foco visível; atalhos (incluindo Esc duas vezes para saída rápida); comandos por voz; alvos de toque de pelo menos 24 × 24 px; compatível com acionadores | Fazer a jornada sem mouse |
| Deficiência intelectual e cognitiva | Linguagem simples, frases curtas e uma ideia por tela; pictogramas; respostas por opções; glossário ao tocar nos termos jurídicos; pausar e retomar; sem CAPTCHA | Revisão com checklist de linguagem simples e teste com usuárias |

A voz pelo navegador (Web Speech API) envia o áudio aos servidores do Google. Por isso ela só é ativada com consentimento próprio e aviso claro. A alternativa sem envio é reconhecimento de voz no aparelho, mais lento.

## 4. Arquitetura técnica

A Liva é um app web instalável que faz no próprio celular tudo o que envolve provas e dados pessoais. O servidor só orquestra a IA e repassa o relatório que a usuária aprova enviar.

### Componentes

| Camada | Tecnologia | Função |
| --- | --- | --- |
| App | Next.js como PWA + Tailwind | Interface acessível e instalável, com nome e ícone neutros |
| Dados no aparelho | IndexedDB + WebCrypto (AES-GCM e SHA-256) | Caso guardado cifrado no celular e hash de cada prova |
| Leitura de provas | Tesseract.js | OCR dos prints feito no navegador; a imagem não sai do aparelho |
| Relatório | pdf-lib + HTML acessível | Relatório gerado no celular, com resumo para a delegacia na primeira página |
| Acessibilidade | VLibras, Web Speech API, ARIA | Libras, voz e leitor de tela |
| Orquestração | n8n (self-hosted) | Workflows de IA, análise de provas e envio à delegacia |
| IA | Claude (Anthropic), pela API | Acolhimento, classificação, explicações e extração de dados |
| Base de conhecimento | Arquivos Markdown versionados ([base-juridica/](base-juridica/)) | Leis, direitos e mitos do tipo de caso vão no prompt, cada trecho com fonte e data |
| Infraestrutura | Uma VM com Docker Compose (n8n e Caddy) | Hospedagem simples com HTTPS |

### Workflows do n8n

1. **Ingestão da base jurídica:** fora da demo. Só entra se a base crescer e passar a usar busca vetorial (RAG com Qdrant).
2. **Chat de acolhimento:** regras de gatilho por palavra-chave e Claude, que só responde sobre leis com a base jurídica do tipo de caso, citando a fonte.
3. **Detecção de provas:** recebe o texto do OCR e devolve data, tipo de ameaça, prazo e valor pedido para a usuária confirmar. Perfis e links são lidos no próprio aparelho.
4. **Envio à delegacia:** valida e repassa o relatório aprovado à API da Polícia Civil.
5. **Delegacia simulada:** implementa a API na demo e devolve um protocolo.

Os workflows estão em [n8n/](../n8n/).

### Fluxo de dados

1. A usuária conversa com a Liva. O app remove dados pessoais antes de mandar o texto ao n8n.
2. O agente responde com acolhimento, tipo de violência, gravidade e fontes. Se houver gatilho de risco, o app abre a tela de ajuda.
3. Os prints são lidos no celular. Só o texto vai para a detecção de provas, com consentimento.
4. O app monta a linha do tempo, calcula o SHA-256 de cada prova e gera o relatório.
5. Com aprovação explícita, o relatório vai à delegacia pelo n8n, sem cópia no servidor. Sem convênio, o app guia o envio pelo canal oficial do estado.

### API com a delegacia (proposta)

| Rota | Função |
| --- | --- |
| `POST /v1/denuncias` | Envia o relatório (dados em JSON + PDF) e devolve protocolo |
| `GET /v1/denuncias/{protocolo}` | Consulta o andamento |
| `GET /v1/canais/{uf}` | Lista os canais do estado e o que aceitam online |

O contrato completo está em [docs/api/openapi.yaml](api/openapi.yaml).

## 5. Uso de IA

A IA aparece em dois momentos: dentro do produto, para acolher e orientar a usuária, e no desenvolvimento, para acelerar o trabalho da equipe. Em nenhum caso a IA decide pela usuária ou envia algo sem aprovação.

### No produto

| Modelo | Onde é usado | Por que | Limites e cuidados |
| --- | --- | --- | --- |
| Claude (chat) | Conversa de acolhimento, identificação do tipo de violência e da gravidade, explicação de direitos | Conversa natural em linguagem simples, com saída estruturada para o app | Responde sobre leis só com a base curada, que vai no prompt, e cita a fonte. Enquadramento legal é sempre sugestão. Pela API da Anthropic, cujos termos comerciais não usam os dados para treino |
| Claude (extração estruturada) | Leitura dos prints para montar a linha do tempo | Poupa a usuária de digitar data, ameaça e prazo | Recebe só o texto do OCR, sem dados pessoais. Nada entra na linha do tempo sem confirmação dela |
| Regras fixas (sem IA) | Detecção de gatilhos de risco | Segurança não pode depender só do modelo | Rodam antes do Claude; na dúvida, o caso é escalado para ajuda humana |
| Tesseract.js (OCR, não generativo) | Leitura do texto dos prints | Funciona no aparelho, sem enviar a imagem | Pode errar em prints de baixa qualidade; a usuária revisa |

### No desenvolvimento

| Ferramenta | Onde foi usada | Por que |
| --- | --- | --- |
| Claude (Anthropic) | Levantamento de requisitos, conferência da base legal, documentação, estrutura do repositório e revisão do projeto | Acelerar a especificação e encontrar inconsistências antes de programar |
| Seedance 2.0 Fast (Davinci) | Cenas do vídeo de apresentação, em desenho 2D | Produzir um vídeo explicativo em pouco tempo |

#### Funcionalidades feitas com ajuda do Claude (Claude Code)

| Funcionalidade | O que o Claude fez | Como a equipe revisou | PR |
| --- | --- | --- | --- |
| Prompt do chat da Liva (workflow 2 do n8n) | Adaptou o prompt escrito pela equipe aos requisitos: a IA não pede dados pessoais (RNF03, RNF05) e a resposta mantém o formato que o app usa | Teste automático que confere as proibições do prompt; revisão do PR | [#40](https://github.com/mariaclarapma/LIVA/pull/40) |
| Gatilhos de risco do protótipo | Trocou os gatilhos do chat do protótipo pelos do app (`lib/gatilhos.ts`) e fez o chat mostrar a ajuda sem perder a resposta | Teste automático que exige as duas listas iguais; revisão do PR | [#42](https://github.com/mariaclarapma/LIVA/pull/42) |
| Conferência da base jurídica | Comparou a base com o texto oficial no Planalto e no gov.br, corrigiu o texto sobre IA no deepfake e fechou os pontos "a conferir" | Cada afirmação tem link para a norma oficial; revisão do PR | [#42](https://github.com/mariaclarapma/LIVA/pull/42) |
| Publicação do protótipo no GitHub Pages | Escreveu o workflow que publica a pasta `prototipo/` a cada push na main | Site aberto e testado depois do merge | [#41](https://github.com/mariaclarapma/LIVA/pull/41) |
| Atualização da documentação | README, links com o novo nome do repositório e o que já existe e o que falta em TECNOLOGIAS.md e neste documento | Revisão do PR | [#39](https://github.com/mariaclarapma/LIVA/pull/39), [#43](https://github.com/mariaclarapma/LIVA/pull/43) |

Todo código e texto feito com ajuda de IA passou por revisão de uma pessoa da equipe, num pull request, antes de entrar na main. A lista acima cobre só o que foi feito com o Claude Code; as demais pessoas da equipe acrescentam aqui o que fizeram com IA.

No vídeo, todas as personagens são fictícias e desenhadas, sem rosto de pessoa real e sem imagem íntima, mesmo sugerida. O vídeo informa que as imagens foram geradas por IA.

## 6. Privacidade, segurança e dados fictícios

O próprio processo de denúncia não pode expor a mulher de novo. Por isso a Liva segue regras fixas de privacidade desde o desenho, de acordo com a LGPD (dados sobre vida sexual são sensíveis e exigem consentimento específico).

- **Imagem íntima nunca sai do celular.** Prints e dados do caso ficam cifrados no aparelho. O servidor não grava conversas nem provas.
- **Consentimento por etapa.** Usar a IA, ler prints, gerar o relatório e enviar à delegacia são autorizações separadas, que podem ser revogadas.
- **Nada sai sem aprovação.** Todo pedido ou denúncia aparece para revisão antes de um botão "Aprovar". Antes de aprovar, a usuária é avisada de que "apagar tudo" não desfaz o que já foi enviado.
- **Minimização.** Nome e documentos só entram no relatório, preenchidos no aparelho. O texto enviado à IA passa antes por remoção de dados pessoais.
- **Segurança da usuária.** Saída rápida (Esc duas vezes), app instalado com nome e ícone neutros, sem notificações na tela de bloqueio e com "apagar tudo".
- **Menores de idade.** Se a pessoa atingida tiver menos de 18 anos, o app não aceita arquivos, desliga a leitura de prints e encaminha para Conselho Tutelar, Disque 100, SaferNet e Take It Down.
- **Servidor.** n8n sem salvar dados de execução, HTTPS, sem analytics de terceiros. Única exceção declarada de script externo: VLibras (gov.br).

### Dados usados na demo

A demo não usa nenhum dado real. Personas, conversas, prints, perfis, links e protocolos são fictícios e criados pela equipe. A delegacia é simulada por um workflow do n8n. Os números sobre o problema vêm de pesquisas públicas, citadas na seção 8.

## 7. Viabilidade, riscos e próximos passos

O MVP é viável em poucos dias porque usa ferramentas prontas (Next.js, n8n, VLibras) e custo baixo: uma VM pequena e o consumo da API da Anthropic. O que depende de terceiros fica simulado na demo, com caminho claro para a versão real.

### O que é real e o que é simulado na demo

| Funcionalidade | Na demo | Versão real |
| --- | --- | --- |
| Acolhimento, direitos, plano de ação | Funcionando com base jurídica curada | Base revisada por advogada parceira e atualizada periodicamente |
| Chat de acolhimento | No protótipo publicado, perguntas fixas, sem IA. O chat com o Claude está pronto no n8n, mas ainda não tem tela | Chat com o Claude na tela do app, com as perguntas fixas como reserva se a IA falhar |
| Relatório de provas | Funcionando no aparelho, com SHA-256 de cada arquivo e PDF pela impressão do navegador | Igual, com validação por delegacias parceiras |
| Dados do caso no celular | No protótipo, guardados no navegador sem cifra | Guardados cifrados (IndexedDB + AES-GCM) |
| Envio à Delegacia da Mulher | API simulada com protocolo fictício | Convênio com a Polícia Civil de um estado piloto; até lá, ficha pré-preenchida no canal oficial |
| Atendimento humano | Tela de encaminhamento | Acordo com SaferNet ou ONGs de atendimento |
| Busca de DEAM | Mapa com DEAMs, delegacias, Defensorias e centros de referência do OpenStreetMap, busca por cidade, endereço ou CEP e rota no mapa | Base oficial, já que o OpenStreetMap pode ter locais faltando ou desatualizados |

### Riscos e mitigações

| Risco | Mitigação |
| --- | --- |
| A usuária entender a orientação como parecer jurídico | Aviso fixo, enquadramento sempre como sugestão e encaminhamento para Defensoria Pública |
| IA inventar lei ou deixar passar um risco | Base curada no prompt e resposta limitada a ela; regras fixas de gatilho antes da IA; na dúvida, escalar |
| Lei ou prazo desatualizado | Fonte e data em cada trecho; revisão antes de cada versão |
| Dados passarem pelo n8n durante a execução | Salvamento desligado, remoção de dados pessoais antes do envio |
| Agressor descobrir o app | Nome e ícone neutros, saída rápida, apagar tudo |
| Linguagem revitimizar | Frases proibidas no prompt, testes e validação com usuárias |

### Próximos passos

1. Validar a jornada e os pictogramas com mulheres com deficiência intelectual, visual e auditiva.
2. Revisar a base jurídica com advogada ou Defensoria Pública.
3. Buscar um estado piloto para o convênio de envio à Delegacia da Mulher.
4. Firmar parceria com organização de atendimento às vítimas para o encaminhamento humano.

## 8. Fontes

Dados conferidos em 05/12/2026.

| Dado | Situação | Fonte |
| --- | --- | --- |
| 8,8 milhões de brasileiras (10% das mulheres com 16 anos ou mais) sofreram violência digital em 12 meses | Conferido | DataSenado, Pesquisa Nacional de Violência contra a Mulher 2025 |
| Chantagem com imagens íntimas passou de 1% (2023) para 2% (2025) | Conferido | Procuradoria da Mulher do Senado |
| Em 2024, só 2,9% dos sites brasileiros passaram em todos os testes de acessibilidade (26,3 milhões de sites avaliados) | Conferido | IT Forum e Canaltech, sobre a pesquisa BigDataCorp e Movimento Web para Todos |
| Mulheres com deficiência têm índices maiores de violência doméstica e menos conhecimento sobre mecanismos de proteção | Verificar o número exato no recorte de mulheres com deficiência do DataSenado antes de citar | DataSenado 2025 |
| Prazo de até 2 horas para remover conteúdo íntimo, inclusive feito com IA | Conferido | Decreto 12.976/2026 |
| Pena aumentada quando a violência psicológica usa IA para alterar imagem ou som | Conferido | Lei 15.123/2025 |

Referência para orientações de prevenção: Cartilha de Segurança para Internet, CERT.br (licença CC BY-NC-ND 4.0, usada como fonte, sem cópia do texto).
