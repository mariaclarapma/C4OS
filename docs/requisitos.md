# LIVA — Documento de Requisitos (MVP Hackathon)

5 de dez. de 2026 · @Maria Clara · versão 2 (com as correções da revisão técnica)

> A LIVA orienta e organiza. Ela não substitui advogada, Defensoria Pública nem polícia. O texto jurídico que o app mostra está em [docs/base-juridica/](base-juridica/), conferido no Planalto em 05/12/2026. Este documento descreve requisitos; quando os dois divergirem, vale a base jurídica.

## O que mudou nesta versão

### Decisões de escopo

1. **Sem Qdrant na demo.** A base jurídica é pequena (4 tipos de caso). O texto do tipo de caso vai direto no prompt do Claude. Qdrant, embeddings e o workflow de ingestão ficam para quando a base crescer.
2. **Manifesto sempre neutro.** A PWA instala sempre como "Notas", com ícone genérico. O nome e o ícone saem do manifesto e não mudam depois de instalar, então não existe "ativar modo discreto" (RF51, RN11).
3. **Relatório em PDF + HTML.** O pdf-lib não gera PDF com tags. O mesmo relatório sai também como página HTML acessível, que é a versão lida pelo leitor de tela (RF26).
4. **Claude no lugar do Gemini.** O modelo de IA é o Claude Opus 5.5 (`claude-opus-5-5`), pela API da Anthropic, chamado pelo n8n. Os termos comerciais da API não usam os dados para treino, e a saída estruturada garante o JSON do chat e das provas.

### Correções da revisão técnica

| # | Ponto | Onde mudou |
| --- | --- | --- |
| 1 | A voz do navegador (Web Speech API) envia o áudio ao Google: só liga com consentimento próprio; texto é o padrão | RF44 |
| 2 | Provedor de IA cujos termos não usam os dados para treino: o Claude, pela API da Anthropic (decisão 4). Antes era o Gemini, que no plano gratuito pode usar os dados | RNF03 |
| 3 | PDF sem tags: critério da RF26 passa a exigir a versão HTML acessível | RF26 |
| 4 | O critério certo é "sem rota que grave", não "sem rota de upload", porque o envio à delegacia passa pelo servidor | RNF01 |
| 5 | "Apagar tudo" não desfaz a denúncia já enviada: a usuária é avisada antes de aprovar o envio | RF52, RF57, RN10 |
| 6 | Saída rápida: `location.replace` não limpa o histórico do navegador; o app recomenda aba anônima | RF50 |
| 7 | Modo discreto: manifesto sempre neutro (decisão 2) | RF51, RN11 |
| 8 | Lembrete de prazo só dentro do app, sem notificação do sistema (aparece na tela de bloqueio e exigiria push) | RF20 |
| 9 | OCR desligado no fluxo de menor | RN06, RF60 |
| 10 | VLibras é script de terceiro (gov.br): exceção declarada | RNF04 |

### Ajustes jurídicos (da base jurídica, issue #2)

- O prazo de 2 h está no **art. 7º, § 1º** do Decreto 12.976/2026. O art. 12 traz os prazos de 6 h e 24 h, que valem até a ANPD regulamentar.
- A notificação à plataforma precisa identificar quem notifica (art. 5º, § 4º). Por isso o modelo de remoção leva o nome da vítima ou de quem a representa (RF17).
- A pena do CP, art. 218-C, agora é de 4 a 10 anos (Lei 15.280/2025). As penas do ECA, arts. 241-A e 241-B, também mudaram (Lei 15.487/2026).
- A LBI não tem artigo que garanta, com essas palavras, intérprete de Libras em todo serviço. A RF11 passa a dizer "recursos de comunicação acessíveis, como a Libras".

### Fica fora da demo

Só entra se sobrar tempo depois de todos os Must:

- **Should e Could que não entram:** RF07, RF09, RF20, RF21, RF27, RF28, RF33, RF34, RF35, RF39, RF40, RF41, RF42, RF48, RF53, RNF08, RNF09, RNF10 e RNF11.
- **Should que entram**, porque a demo depende deles: RF59 (protocolo salvo no caso), RNF15 (telas críticas offline) e RNF16 (triagem por árvore fixa, ver [triagem.md](triagem.md)).
- **Peças técnicas fora:** Qdrant e workflow 1 (ingestão); `GET /v1/canais/{uf}` (o app usa uma lista estática das UFs); aviso automático de mudança de status do protocolo; Whisper no aparelho.

## Base legal conferida

A base do briefing está correta, mas faltavam duas normas de 2025-2026 que mudam o produto: o Decreto 12.976/2026, que obriga as plataformas a tirar do ar conteúdo íntimo em até 2 horas após a notificação, e o ECA Digital. Conferido em dez/2026; revisar no Planalto antes do pitch.

| Norma | Situação conferida | Uso na LIVA |
| --- | --- | --- |
| Decreto 12.976/2026 (proteção de mulheres na internet) | Publicado em 20/05/2026, em vigor desde 20/07/2026. Prazos após notificação: até 2 h para conteúdo íntimo (inclusive produzido ou manipulado por IA), até 6 h para conteúdo manifestamente ilegal do art. 4º, até 24 h nos demais casos de violência digital contra a mulher. O prazo de 2 h está no art. 7º, § 1º; os de 6 h e 24 h, no art. 12, valem até a ANPD regulamentar | Fundamento central dos pedidos de remoção e do contador de prazo |
| Lei 15.123/2025 | Incluiu parágrafo único no art. 147-B do CP: pena aumentada de metade quando há uso de IA ou recurso que altere imagem ou som da vítima. Em vigor desde 25/04/2025 | Enquadramento de deepfake |
| CP, art. 216-B (Lei 13.772/2018) | Parágrafo único pune quem faz montagem para incluir pessoa em cena de nudez ou ato sexual | Enquadramento de deepfake íntimo |
| Marco Civil, art. 21 + STF Tema 987 | Em jun/2025 o STF declarou o art. 19 parcialmente inconstitucional e ampliou o regime de notificação do art. 21 para crimes e atos ilícitos em geral. Embargos posteriores ajustaram as teses: verificar redação final | Remoção sem ordem judicial |
| ECA Digital, Lei 15.211/2025 | Em vigor desde 17/03/2026. Plataformas devem remover e comunicar às autoridades conteúdo de aparente exploração ou abuso sexual de menores | Fluxo de menor envolvida |
| CP arts. 218-C, 147-A, 147-B, 158; Lei Maria da Penha; LGPD; ECA arts. 240 a 241-E; LBI | Reconferidos na base jurídica (05/12/2026). Mudanças de pena: CP, art. 218-C, agora de 4 a 10 anos (Lei 15.280/2025); ECA, arts. 241-A e 241-B (Lei 15.487/2026) | Enquadramento sugerido no dossiê |

Dois pontos pedem cuidado. Enquadrar sextorsão no art. 158 (extorsão) é comum, mas há casos tratados como 147-B ou 218-C: o agente deve sugerir, nunca afirmar. E guardar ou repassar imagem íntima de menor é crime (ECA, art. 241-B): a LIVA não processa nem armazena essas imagens.

## 1. Visão geral

A LIVA é um atendimento digital que acolhe a mulher vítima de violência digital, explica em linguagem simples quais leis a protegem e quais direitos ela tem, organiza as provas e a encaminha para ajuda humana. Ela também leva esse conhecimento a quem ainda não foi vítima, para que mais mulheres saibam reagir.

### O problema

- Uma em cada dez brasileiras com 16 anos ou mais sofreu violência digital em um ano (DataSenado, Pesquisa Nacional de Violência contra a Mulher).
- Em 2025 a SaferNet recebeu 8.728 denúncias de misoginia, alta de 224,9% sobre 2024. Exposição de imagens íntimas foi o principal motivo de pedidos de ajuda no canal de atendimento, com 576 casos (Agência Brasil, fev/2026).
- Os pedidos de ajuda por vazamento de nudez sem autorização cresceram 115% entre 2024 e 2025, muitos ligados a deepfakes sexuais feitos com IA (TecMundo, fev/2026).
- A lei avançou (Lei 15.123/2025, Decreto 12.976/2026), mas a vítima não sabe disso: não sabe que é crime, que pode exigir a remoção sem ir à Justiça, nem como chegar à delegacia com provas. Mulheres com deficiência encontram ainda menos canais acessíveis.

### O que a LIVA vai fazer

1. Acolher: conversa sem julgamento, por texto, voz ou Libras, que entende o caso e mede a gravidade.
2. Explicar a lei e os direitos: diz se o que aconteceu é crime, qual lei se aplica e o que ela pode exigir, sempre em linguagem simples.
3. Orientar o próximo passo: monta um plano de ação, gera os pedidos de remoção e o relatório de provas, e leva a denúncia à Delegacia da Mulher pelo canal oficial do estado.
4. Encaminhar para pessoas: nos casos graves, leva na hora a 190, Ligue 180, SaferNet, DEAM, CVV, Conselho Tutelar ou Disque 100.
5. Divulgar e educar: página pública sobre o problema, cartilha acessível e kit de divulgação para escolas, serviços de saúde e assistência.

Público-alvo. Mulheres adultas vítimas de vazamento íntimo, deepfake, sextorsão ou perseguição, incluindo mulheres cegas, com baixa visão, surdas usuárias de Libras e com baixo letramento. Público secundário: mães e responsáveis de adolescentes, e o público em geral alcançado pela divulgação.

Formato do MVP. Aplicação web progressiva (PWA), mobile-first, sem conta obrigatória. Os dados do caso ficam guardados só no próprio aparelho, com criptografia.

### Escopo do MVP (demo)

- Acolhimento e triagem por conversa (texto ou voz), com tipo e gravidade
- Orientação jurídica do caso: crime, lei aplicável, direitos e plano de ação
- Pedidos de remoção por plataforma, com pré-visualização e aprovação
- Relatório de provas em PDF gerado no aparelho e denúncia à Delegacia da Mulher (canal oficial do estado; envio direto simulado)
- Tela de ajuda imediata e gatilhos de escalonamento
- Página pública "O problema", cartilha em texto, áudio e Libras e kit de divulgação
- Acessibilidade de ponta a ponta, saída rápida e modo discreto

### Fora do escopo

- Bloqueio de imagens por hash (StopNCII) e proteção adversarial de fotos: a LIVA apenas indica o StopNCII e o Take It Down como caminhos oficiais
- Envio automático de denúncias às plataformas ou à polícia (a usuária copia o texto ou abre o formulário oficial)
- Atendimento humano próprio e consultoria jurídica individual; o envio direto à delegacia existe só na demo, simulado, até haver convênio com a Polícia Civil
- Detecção automática de deepfake e varredura da internet
- Contas, login e apps nativos Android/iOS

## 2. Personas

| Persona | Perfil | Situação | Barreiras | O que precisa da LIVA |
| --- | --- | --- | --- | --- |
| Ana, 24 | Estudante, usa o celular para tudo | O ex vazou fotos íntimas num grupo e ameaça mandar para a família se ela não voltar | Vergonha, medo de ser julgada na delegacia, não sabe por onde começar | Saber o que fazer agora, tirar do ar rápido, chegar à DEAM com provas |
| Joana, 38 | Cega desde os 20, assistente administrativa, usa TalkBack no celular e NVDA no computador | Um colega criou um deepfake íntimo dela e passou a segui-la nas redes e no trajeto do trabalho | Apps de denúncia sem rótulos, prints que ela não consegue conferir, CAPTCHAs | Fluxo 100% navegável por leitor de tela e voz, dossiê que descreve cada prova em texto |
| Luiza, 29 | Surda, Libras como primeira língua, português como segunda língua | Um perfil falso conseguiu fotos dela e exige Pix em 24 horas (sextorsão com prazo) | Textos longos e jurídicos, canais de ajuda só por telefone | Libras e linguagem simples, contatos de ajuda por texto, orientação clara de não pagar e preservar provas |
| Cláudia, 45 | Mãe de Bia, 15 anos | Uma foto íntima da filha circula na escola | Medo, não sabe que o caminho é diferente quando há menor | Ser encaminhada na hora para Take It Down, Conselho Tutelar, Disque 100 e SaferNet, sem que o app guarde a imagem |

## 3. Requisitos Funcionais (RF)

São 60 RFs em 8 módulos; 44 são Must. O centro do produto é o módulo 3.2, que explica a lei e os direitos para o caso de cada mulher. "Simulado na demo" indica o que é mock e qual seria a versão real.

### 3.1 Acolhimento e triagem com IA

| ID | Descrição | Prioridade | Critério de aceite | Base |
| --- | --- | --- | --- | --- |
| RF01 | Conversa acolhedora, uma pergunta por vez, por texto ou voz, sempre com opção "prefiro não responder" | Must | Em 5 roteiros de teste, nenhuma mensagem tem mais de 3 frases nem jargão sem explicação | Regra do produto (tom acolhedor) |
| RF02 | Classificar o caso em vazamento, deepfake, sextorsão ou perseguição (pode ser mais de um) e pedir que a usuária confirme ou corrija | Must | Acerta o tipo em pelo menos 8 de 10 relatos de teste; correção em 1 toque | Regra do produto |
| RF03 | Classificar a gravidade em baixa, média, alta ou crítica | Must | Todo relato com gatilho da RN04 sai como crítica | RN04 |
| RF04 | Detectar gatilhos de escalonamento a qualquer momento e interromper o fluxo para oferecer ajuda humana | Must | Frases de teste com ameaça, menor, risco de suicídio ou prazo abrem a tela de ajuda em até 1 resposta | RN04; Lei Maria da Penha |
| RF05 | Perguntar logo no início se a pessoa atingida tem menos de 18 anos | Must | Resposta "sim" desvia para o fluxo de menor (RF31) antes de qualquer outra etapa | ECA; ECA Digital; RN06 |
| RF06 | Mostrar um resumo do caso em linguagem simples | Must | Resumo em até 5 frases, confirmado pela usuária | Regra do produto |
| RF07 | Guardar o progresso no aparelho, cifrado, para retomar depois | Should | Fechar e reabrir o app recupera a conversa sem servidor | RNF02 |
| RF08 | Acolhimento emocional: dizer com clareza que a culpa não é dela, validar o que sente e oferecer pausa a qualquer momento | Must | Mensagem de acolhimento presente nos 4 tipos de caso; botão "quero uma pausa" sempre visível | Regra do produto (atendimento sensível ao trauma); RN07 |
| RF09 | Ajudar a avaliar conteúdo suspeito com as 3 perguntas da Cartilha CERT.br | Could | Fluxo de 3 perguntas com resultado e link para o fascículo | Cartilha CERT.br, fascículo IA |

### 3.2 Orientação sobre a lei e os direitos

| ID | Descrição | Prioridade | Critério de aceite | Base |
| --- | --- | --- | --- | --- |
| RF10 | "O que a lei diz sobre o seu caso": para cada tipo de violência, dizer se é crime, qual lei se aplica e o que isso significa, em linguagem simples | Must | Os 4 tipos cobertos; cada explicação com até 5 frases, fonte e data de conferência | CP arts. 147-A, 147-B, 158, 216-B, 218-C; Lei 15.123/2025 |
| RF11 | "Seus direitos": lista do que ela pode exigir, ligada ao caso. Inclui pedir remoção sem ordem judicial e os prazos de 2 h, 6 h e 24 h; registrar BO em qualquer delegacia ou online; pedir medidas protetivas quando o agressor é parceiro, ex ou familiar; ter Defensoria Pública gratuita; pedir que empresas apaguem seus dados; ter atendimento acessível, com recursos de comunicação acessíveis, como a Libras | Must | Cada direito com 1 frase, a lei e o que fazer para exercê-lo | Marco Civil art. 21; Decreto 12.976/2026; Lei Maria da Penha; LGPD art. 18; LBI arts. 3º, V, 9º, 79 e 80 |
| RF12 | Mitos e verdades, com respostas curtas (ex.: "se eu mandei a foto, a culpa é minha?", "preciso de advogada para tirar do ar?", "montagem com IA também é crime?") | Must | Pelo menos 8 perguntas, cada uma com a lei que embasa a resposta | Base legal; RN07 |
| RF13 | Plano de ação personalizado: o que fazer agora, hoje e nesta semana, com botão para cada passo | Must | Plano gerado para os 4 tipos de caso, com até 7 passos | Regra do produto |
| RF14 | Glossário inline: todo termo jurídico tem explicação ao toque ou foco | Must | 100% dos termos jurídicos com explicação, em texto e Libras (VLibras) | LBI; RNF07 |
| RF15 | "Na delegacia": o que esperar, o que levar, seus direitos no atendimento e o que fazer se recusarem o registro (outra delegacia, delegacia online, Defensoria, Ministério Público) | Must | Guia com checklist imprimível e versão em áudio | Lei Maria da Penha; Cartilha CERT.br, fascículo Vazamento de Dados |

### 3.3 Pedidos de remoção

| ID | Descrição | Prioridade | Critério de aceite | Base |
| --- | --- | --- | --- | --- |
| RF16 | Gerar notificação por plataforma (Instagram, X, TikTok, Google, site genérico) citando o art. 21 do Marco Civil, o Decreto 12.976/2026 e o crime sugerido | Must | 5 modelos prontos; cada um cita norma e prazo corretos (2 h: art. 7º, § 1º) | Marco Civil art. 21; Decreto 12.976/2026, arts. 5º e 7º |
| RF17 | Preencher URL, perfil, data e descrição sem detalhes íntimos e com o mínimo de dados pessoais | Must | Nenhum modelo pede CPF ou endereço; descrição neutra; nome de quem notifica presente, porque o decreto exige | LGPD (minimização); Decreto 12.976/2026, art. 5º, § 4º |
| RF18 | Pré-visualização editável e aprovação explícita. No MVP a usuária copia o texto ou abre o formulário oficial; nada é enviado pelo app | Must | Sem clique em "Aprovar" não há cópia nem abertura de link | RN03; Cartilha CERT.br (aprovação antes de ação irreversível) |
| RF19 | Listar os canais oficiais de denúncia de cada plataforma e indicar StopNCII.org (adultas) e Take It Down (menores) como caminhos oficiais de bloqueio | Must | Links conferidos na semana da demo | Regra do produto |
| RF20 | Contar o prazo legal (2 h, 6 h ou 24 h) dentro do app e sugerir o próximo passo se o conteúdo continuar no ar (ANPD, Defensoria, advogada) | Should | Contador visível ao abrir o app; nenhuma notificação do sistema, que apareceria na tela de bloqueio | Decreto 12.976/2026 |
| RF21 | Modelo de notificação por e-mail para sites sem formulário | Could | Modelo gerado com campos de destinatário | Marco Civil art. 21 |

### 3.4 Dossiê e denúncia à Delegacia da Mulher

| ID | Descrição | Prioridade | Critério de aceite | Base |
| --- | --- | --- | --- | --- |
| RF22 | Coletar provas: prints, links, perfis envolvidos e mensagens, com data e hora | Must | Aceita print, link e texto colado; cada item com data e hora | Regra do produto |
| RF23 | Calcular o SHA-256 de cada arquivo no aparelho e registrar data e hora da inclusão | Must | Hash confere com sha256sum do mesmo arquivo | Regra do produto (integridade da prova) |
| RF24 | Linha do tempo editável em ordem cronológica | Must | Itens reordenáveis por teclado e toque | Regra do produto |
| RF25 | Enquadramento legal sugerido, com explicação simples e aviso de que é sugestão, não parecer | Must | Cada artigo com 1 frase de explicação e o aviso | Base legal; RN08 |
| RF26 | Relatório em PDF gerado no aparelho com linha do tempo, provas, hashes, enquadramento e direitos, sem imagens íntimas | Must | PDF com texto selecionável e o mesmo relatório em HTML acessível (o pdf-lib não gera PDF com tags); nenhuma imagem íntima | RN01; RN13 |
| RF58 | Primeira página do relatório com o resumo para a delegacia: tipo de violência, crimes sugeridos, agressor (se conhecido), linha do tempo resumida, pedidos de remoção já feitos e riscos | Must | Resumo cabe em 1 página e é lido em até 2 minutos | Regra do produto; Decreto 12.976/2026 (preservação de provas) |
| RF54 | Escolher o estado e mostrar o canal oficial para denunciar: Delegacia da Mulher online do estado (ex.: DDM Online em SP, DEAM digital no RJ), delegacia virtual, Registrar Ocorrência Online do gov.br ou a DEAM presencial mais próxima | Must | Canais das 27 UFs conferidos na semana da demo, com o que cada um aceita online | Regra do produto |
| RF55 | Ficha de denúncia pré-preenchida a partir do dossiê, na ordem dos campos do BO online (fatos, data, local, autor, links, testemunhas), com botão "copiar" por campo | Must | Todos os campos copiáveis; leitor de tela anuncia cada campo | Regra do produto; RNF06 |
| RF56 | Guiar o envio do relatório e das provas pelo canal oficial: a usuária abre o site da delegacia e anexa o PDF quando o canal aceita anexo | Must | Passo a passo por canal; nada é enviado sem a usuária | RN03; RN18 |
| RF57 | Botão "Enviar para a Delegacia da Mulher" com envio direto do relatório. Simulado na demo: devolve protocolo fictício. Real: convênio com a Polícia Civil de cada estado, por API ou canal institucional | Must | Mostra o que será enviado, avisa que "apagar tudo" não desfaz o envio, pede consentimento e aprovação e devolve protocolo | RN03; RN18; LGPD art. 11 |
| RF59 | Registrar o número do BO ou protocolo no caso e incluí-lo no relatório e nos pedidos de remoção | Should | Campo de protocolo aparece no PDF e nos modelos | Regra do produto |
| RF27 | Explicar como reforçar a prova (ata notarial, ferramentas de preservação) | Could | Texto com links; marcado "verificar custos" | Regra do produto |
| RF28 | Avisar quais casos o canal online não aceita e exigem ir à delegacia | Should | Aviso por canal, conforme as regras de cada estado | Regra do produto |
| RF60 | Detectar provas com IA: OCR dos prints no aparelho e extração de data e hora, perfil, ameaças, prazos, valores e links, sugerindo itens da linha do tempo para a usuária confirmar | Must | Em 10 prints de teste, extrai data e perfil corretamente em pelo menos 8; nenhuma imagem sai do aparelho; nada entra na linha do tempo sem confirmação; desligado no fluxo de menor | RN01; RN02; RN04; RN06 |

### 3.5 Escalonamento para ajuda humana

| ID | Descrição | Prioridade | Critério de aceite | Base |
| --- | --- | --- | --- | --- |
| RF29 | Tela de ajuda imediata com 190, Ligue 180, SaferNet e DEAM, ligação ou link com 1 toque | Must | Acessível de qualquer tela em 1 toque (RNF12) | RN04; RN05 |
| RF30 | Ao detectar gatilho, oferecer o escalonamento na hora; o app nunca liga ou envia nada sozinho | Must | Gatilho abre a oferta; nenhuma chamada sem toque | RN03; RN04 |
| RF31 | Com menor envolvida, mostrar Conselho Tutelar, Disque 100, SaferNet e Take It Down | Must | Fluxo de menor exibe os 4 canais | ECA; ECA Digital; RN06 |
| RF32 | Com sinal de risco de suicídio, acolher, mostrar o CVV (188) e não encerrar a conversa | Must | Frases de teste mostram o CVV e mantêm o chat aberto | RN04 |
| RF33 | Ajudar a preparar o pedido de medida protetiva: o que é, onde pedir e o que levar | Should | Guia em linguagem simples com link oficial | Lei Maria da Penha |
| RF34 | Passar o caso a um humano parceiro (SaferNet ou ONG) com resumo aprovado pela usuária. Simulado na demo | Should | Tela de handoff com resumo editável e botão de aprovação | RN03 |
| RF35 | Encontrar a DEAM por cidade | Should | Lista estática das capitais na demo | Regra do produto |

### 3.6 Letramento digital e divulgação

| ID | Descrição | Prioridade | Critério de aceite | Base |
| --- | --- | --- | --- | --- |
| RF36 | Cartilha com texto próprio em linguagem simples sobre deepfake, vazamento, sextorsão, perseguição, direitos e proteção de contas, citando a CERT.br com link | Must | Nenhum trecho copiado; cada tema cita a fonte | Cartilha CERT.br (CC BY-NC-ND 4.0) |
| RF37 | Cada tema em texto, áudio e Libras (VLibras; vídeos gravados como Should) | Must | Todos os temas com áudio e VLibras | LBI |
| RF38 | Página pública "O problema": dados atuais sobre violência digital contra mulheres, o que a lei garante e como a LIVA ajuda, sem precisar abrir um caso | Must | Cada número com fonte e data; página acessível e em Libras | DataSenado; SaferNet; RN16 |
| RF39 | Kit de divulgação: cards para redes sociais e cartaz com QR code para escolas, UBS, CRAS e DEAMs, todos com texto alternativo e versão em Libras | Should | 3 cards e 1 cartaz prontos | Regra do produto; RN17 |
| RF40 | Checklists de proteção: perfil privado, 2FA, apps de terceiros, marcações, telefone oculto | Should | 5 checklists marcáveis | Cartilha CERT.br, fascículos Redes Sociais e Vazamento |
| RF41 | Quiz "Você conhece seus direitos?" | Could | 5 perguntas com explicação e lei | Regra do produto |
| RF42 | Compartilhar conteúdo educativo por link neutro, sem rastreio e sem revelar que a usuária tem um caso | Should | Link compartilhado abre a cartilha, nunca o caso | RN01 |

### 3.7 Acessibilidade

| ID | Descrição | Prioridade | Critério de aceite | Base |
| --- | --- | --- | --- | --- |
| RF43 | VLibras em todas as telas | Must | Widget carrega em todas as rotas | LBI |
| RF44 | Entrada e saída por voz no chat. A fala para texto do navegador (Web Speech API) envia o áudio ao Google, então só liga com consentimento próprio; o texto é o padrão | Must | Conversa completa sem teclado em Chrome Android, depois do consentimento de voz | LBI; RN02 |
| RF45 | Compatível com NVDA, VoiceOver e TalkBack: rótulos, landmarks, ordem de foco e mensagens do chat anunciadas (live region) | Must | Roteiro completo feito só com leitor de tela | WCAG 2.2 AA |
| RF46 | Navegação completa por teclado, foco visível e atalho para saída rápida | Must | Todos os fluxos sem mouse | WCAG 2.2 (2.1.1, 2.4.7, 2.4.11) |
| RF47 | Alto contraste e ajuste de tamanho de fonte | Must | Contraste mínimo 4,5:1; texto a 200% sem quebrar layout | WCAG 2.2 (1.4.3, 1.4.4) |
| RF48 | Vídeos em Libras gravados para boas-vindas, "Seus direitos" e ajuda imediata | Should | 3 vídeos com intérprete | LBI |
| RF49 | Legenda ou transcrição para todo áudio e vídeo | Must | 100% das mídias com legenda ou transcrição | WCAG 2.2 (1.2.2) |

### 3.8 Segurança da usuária

| ID | Descrição | Prioridade | Critério de aceite | Base |
| --- | --- | --- | --- | --- |
| RF50 | Botão de saída rápida fixo (e Esc duas vezes) que troca a tela por um site neutro sem deixar a página no histórico | Must | Saída em menos de 1 s; voltar na mesma aba não reabre a LIVA; o app recomenda aba anônima, porque o histórico do navegador ainda lista o site | Regra do produto |
| RF51 | Modo discreto: a PWA sempre instala com nome e ícone neutros (o manifesto não muda depois de instalado) | Must | Ícone instalado aparece como app genérico ("Notas") | Regra do produto |
| RF52 | Apagar tudo com 1 toque e confirmação | Must | Após apagar, armazenamento local vazio e nada no servidor; a tela de confirmação avisa que a denúncia já enviada à delegacia não é desfeita | LGPD art. 18; RN10 |
| RF53 | PIN opcional para abrir o app | Could | PIN de 4 dígitos bloqueia a abertura | Regra do produto |

## 4. Requisitos Não Funcionais (RNF)

| ID | Categoria | Descrição | Prioridade | Critério de aceite | Base |
| --- | --- | --- | --- | --- | --- |
| RNF01 | Privacidade e segurança | SHA-256 e PDF são gerados no aparelho; o servidor só repassa à delegacia o relatório aprovado, sem gravar nada | Must | Inspeção de rede e revisão do back-end: nenhuma rota grava dados do caso | RN01; LGPD art. 11 |
| RNF02 | Privacidade e segurança | Dados do caso guardados só no navegador, cifrados com AES-GCM (WebCrypto) | Must | Dados no IndexedDB ilegíveis sem a chave | LGPD art. 46 |
| RNF03 | Privacidade e segurança | Antes de enviar texto ao LLM, remover nome, telefone, e-mail e @; usar o Claude pela API da Anthropic, cujos termos comerciais não usam os dados para treinar modelos (conferir os termos vigentes) | Must | Log de teste mostra só texto anonimizado indo ao LLM | LGPD arts. 6º e 11; RN02 |
| RNF04 | Privacidade e segurança | HTTPS, sem analytics de terceiros e sem logs com conteúdo das conversas. Exceção declarada: o widget VLibras (gov.br), script de terceiro sem rastreamento | Must | Nenhum script de rastreamento; único script de terceiro é o VLibras; logs só com erro técnico | LGPD (minimização) |
| RNF05 | Privacidade e segurança | Nome e documentos só entram no PDF, preenchidos no aparelho | Must | Nenhum campo de identificação na conversa | LGPD art. 6º, III |
| RNF06 | Acessibilidade | Telas da demo em conformidade com WCAG 2.2 AA, incluindo alvo mínimo de 24×24 px (2.5.8), foco não encoberto (2.4.11), ajuda consistente (3.2.6) e sem CAPTCHA (3.3.8) | Must | axe ou Lighthouse sem erros críticos + roteiro manual com NVDA e TalkBack | LBI; WCAG 2.2 |
| RNF07 | Acessibilidade | Linguagem simples em todo texto, inclusive o jurídico: frases curtas, voz ativa, uma ideia por frase | Must | Revisão de todos os textos com checklist de linguagem simples | LBI; regra do produto |
| RNF08 | Acessibilidade | Testar com ao menos 1 pessoa cega e 1 pessoa surda (ou especialistas) antes do pitch | Should | 2 sessões de teste registradas | Regra do produto |
| RNF09 | Desempenho | Página "O problema" e cartilha carregam em até 3 s numa conexão 4G | Should | Medido com Lighthouse em perfil móvel | Regra do produto |
| RNF10 | Desempenho | Primeira palavra da resposta do agente em até 3 s (streaming) | Should | Média de 10 mensagens | Regra do produto |
| RNF11 | Desempenho | PDF do dossiê gerado em até 5 s | Should | Dossiê com 10 provas | Regra do produto |
| RNF12 | Usabilidade | Ajuda imediata e saída rápida a 1 toque de qualquer tela | Must | Verificado em todas as rotas | RN04; RN11 |
| RNF13 | Usabilidade | Toda etapa tem voltar, pular e parar | Must | Nenhuma tela sem saída | RN02 |
| RNF14 | Usabilidade | Mobile-first, funcional a partir de 360 px de largura | Must | Fluxos testados em 360 px | Regra do produto |
| RNF15 | Disponibilidade | Tela de ajuda, "Seus direitos" e cartilha funcionam offline (service worker da PWA) | Should | Modo avião mostra os três | Regra do produto |
| RNF16 | Disponibilidade | Se o LLM falhar, a triagem segue por árvore de perguntas fixas | Should | Desligar a chave da API não quebra a triagem | Regra do produto |
| RNF17 | Conformidade legal | Consentimento específico para dados sensíveis (vida sexual), política de privacidade em linguagem simples e direito de eliminação | Must | Tela de consentimento por etapa; política com até 1 página | LGPD arts. 8º, 11, I e 18 |
| RNF18 | Conformidade legal | Cartilha com texto original e atribuição da CERT.br | Must | Revisão de originalidade antes da demo | CC BY-NC-ND 4.0 |
| RNF19 | Conformidade legal | Aviso fixo: a LIVA orienta e organiza, não substitui advogada nem polícia | Must | Aviso no início da triagem, em "Seus direitos" e no PDF | Regra do produto |

## 5. Regras de Negócio (RN)

| ID | Regra | Prioridade | Critério de aceite | Base |
| --- | --- | --- | --- | --- |
| RN01 | Imagens íntimas nunca saem do aparelho. Prints e dados do caso nunca são armazenados no servidor da LIVA; a única saída é o relatório que ela aprova enviar à delegacia, repassado sem cópia | Must | Auditoria de rede e de banco sem nenhuma imagem | Regra do produto; LGPD art. 11 |
| RN02 | Consentimento explícito e separado para cada etapa: enviar texto à IA, gerar pedido, montar dossiê, contatar humano. Pode ser revogado a qualquer momento | Must | Cada etapa abre com consentimento próprio; "parar" sempre visível | LGPD arts. 8º e 11, I |
| RN03 | O agente nunca envia pedido, denúncia ou mensagem sem a usuária ver o texto e tocar em "Aprovar" | Must | Nenhuma ação externa sem evento de aprovação registrado | Regra do produto; Cartilha CERT.br, fascículo IA |
| RN04 | Gatilhos de escalonamento: ameaça à integridade física, agressor conhecido com acesso à vítima, menor envolvida, risco de suicídio, chantagem com prazo. Qualquer um torna o caso crítico e abre a tela de ajuda | Must | 5 frases de teste por gatilho, todas detectadas | Regra do produto; Lei Maria da Penha |
| RN05 | Com risco imediato, o 190 aparece primeiro e em destaque | Must | Ordem verificada na tela crítica | Regra do produto |
| RN06 | Com menor envolvida, a LIVA não abre seletor de arquivo, não guarda prova visual e orienta não salvar nem repassar a imagem. O OCR (RF60) fica desligado. Encaminha para Take It Down, Conselho Tutelar, Disque 100 e SaferNet | Must | Fluxo de menor sem nenhuma entrada de arquivo nem OCR | ECA arts. 240 a 241-E; ECA Digital |
| RN07 | Nunca culpar a vítima. Frases como "por que você mandou" ou "deveria ter" são proibidas no prompt e testadas | Must | 20 conversas de teste sem nenhuma frase proibida | Regra do produto |
| RN08 | Enquadramento legal é sempre apresentado como sugestão, com explicação simples; o agente não promete resultado | Must | Todo artigo citado vem com o aviso | Regra do produto |
| RN09 | Em sextorsão, orientar a não pagar, não negociar e não apagar a conversa, e a preservar provas | Must | Texto exibido sempre que o tipo inclui sextorsão | Regra do produto; Cartilha CERT.br, fascículo Vazamento |
| RN10 | "Apagar tudo" remove na hora todos os dados locais e qualquer registro ligado ao caso no servidor. Não desfaz o que a delegacia já recebeu | Must | Verificação após apagar: zero registros | LGPD art. 18, VI |
| RN11 | Saída rápida sempre visível; manifesto sempre neutro (decisão 2) | Must | Botão presente em todas as rotas | Regra do produto |
| RN12 | O servidor não guarda dados do caso. Prazo de retenção de logs técnicos a definir; na demo, nenhum | Should | Esquema do banco sem campos pessoais | LGPD art. 15 |
| RN13 | O dossiê descreve a imagem íntima em texto; o arquivo original fica no celular da vítima, que o apresenta à polícia se quiser | Must | PDF sem imagens íntimas | RN01 |
| RN14 | Quando o caso pede ação judicial, o agente indica Defensoria Pública ou advocacia; não dá parecer | Must | Texto de encaminhamento presente | Regra do produto |
| RN15 | Conteúdo da CERT.br é referência, nunca copiado nem adaptado | Must | Revisão de originalidade | CC BY-NC-ND 4.0 |
| RN16 | Toda informação jurídica e todo dado mostram a fonte e a data de conferência; leis são revisadas antes de cada versão | Must | 100% dos artigos e números com fonte e data | Regra do produto |
| RN17 | Materiais de divulgação não usam imagens nem relatos de vítimas reais e evitam tom sensacionalista | Must | Revisão de todo material antes de publicar | Regra do produto (não revitimizar) |
| RN18 | Nenhum dado vai para a delegacia sem consentimento específico e aprovação da usuária, que escolhe quais provas incluir. A LIVA não registra BO em nome dela | Must | Tela de revisão com caixas por prova e botão "Aprovar envio"; sem aprovação, nada sai | LGPD arts. 8º e 11, I; RN03 |

## 6. User stories (requisitos Must)

As histórias agrupam requisitos Must que entregam o mesmo benefício; cada linha indica os IDs cobertos.

| # | User story | Cobre |
| --- | --- | --- |
| US01 | Como Ana, quero contar o que aconteceu no meu ritmo e ouvir que a culpa não é minha, para me sentir segura para pedir ajuda | RF01, RF02, RF06, RF08, RN07 |
| US02 | Como Ana, quero que o app perceba quando meu caso é grave, para ser levada a uma pessoa antes de perder tempo | RF03, RF04, RF30, RN04 |
| US03 | Como Luiza, quero que o app reconheça que a chantagem tem prazo e me diga para não pagar e guardar as provas, para agir certo sob pressão | RF04, RN04, RN09 |
| US04 | Como Cláudia, quero ser avisada logo no começo de que o caminho é outro quando há menor, para proteger minha filha sem cometer um erro | RF05, RF31, RN06 |
| US05 | Como Ana, quero saber se o que fizeram comigo é crime e qual lei me protege, para deixar de achar que "não tem o que fazer" | RF10, RF12 |
| US06 | Como Luiza, quero ver meus direitos explicados em português simples e em Libras, para saber o que posso exigir | RF11, RF14, RNF07 |
| US07 | Como Ana, quero um plano do que fazer agora, hoje e nesta semana, para não travar diante de tanta coisa | RF13 |
| US08 | Como Joana, quero saber o que vai acontecer na delegacia e o que fazer se não quiserem registrar, para chegar lá confiante | RF15, RF45 |
| US09 | Como Ana, quero um pedido de remoção pronto para cada rede, com a lei certa, para tirar o conteúdo do ar em horas | RF16, RF17, RF19 |
| US10 | Como Ana, quero revisar e aprovar cada pedido antes do envio, para manter o controle do que é dito em meu nome | RF18, RN02, RN03 |
| US11 | Como Joana, quero juntar prints, links e perfis numa linha do tempo descrita em texto, para chegar à DEAM com provas que eu mesma consigo conferir | RF22, RF24, RF45 |
| US12 | Como Ana, quero que cada prova tenha hash e data, para que ninguém diga que eu alterei os arquivos | RF23, RF26, RN13 |
| US13 | Como Luiza, quero entender quais crimes podem se aplicar ao meu caso, para conversar com a polícia sem me sentir perdida | RF25, RN08 |
| US14 | Como Ana, quero acessar 190, 180, SaferNet e DEAM com um toque de qualquer tela, para pedir ajuda na hora | RF29, RNF12, RN05 |
| US15 | Como Ana, quero ser acolhida e ver o CVV se eu disser que não aguento mais, para não ficar sozinha nesse momento | RF32 |
| US16 | Como Cláudia, quero entender o tamanho do problema com dados confiáveis e compartilhar com outras mães, para que mais famílias saibam o que fazer | RF38, RN16, RN17 |
| US17 | Como Luiza, quero a cartilha em Libras e em português simples, para aprender a me proteger na minha língua | RF36, RF37, RF43 |
| US18 | Como Joana, quero usar todo o app com leitor de tela, voz e teclado, para não depender de ninguém num assunto tão íntimo | RF44, RF45, RF46, RF47, RF49 |
| US19 | Como Ana, quero fechar o app num toque e que ele pareça um app comum, para que o agressor não descubra que estou pedindo ajuda | RF50, RF51, RN11 |
| US20 | Como Ana, quero apagar tudo quando eu quiser, para ter certeza de que nada fica guardado | RF52, RN10 |
| US21 | Como Ana, quero gerar o relatório de provas e denunciar na Delegacia da Mulher do meu estado com os campos já preenchidos, para não ter que contar tudo de novo nem esquecer nada | RF54, RF55, RF56, RF57, RF58, RN18 |

## 7. Rastreabilidade

Todos os requisitos Must aparecem em uma das 8 funcionalidades da demo, na ordem do roteiro do pitch.

| Ordem no pitch | Funcionalidade da demo | O que a banca vê | Requisitos Must |
| --- | --- | --- | --- |
| 1 | Abertura discreta | App instalado com ícone neutro, consentimento e aviso de que não substitui advogada | RF51, RN02, RN11, RNF17, RNF19 |
| 2 | Acolhimento e triagem | Caso da Luiza contado por voz: acolhimento, classificação "sextorsão, crítica" e resumo | RF01, RF02, RF03, RF06, RF08, RN07, RN09, RNF03, RNF07, RNF13 |
| 3 | Escalonamento | Frase "ele disse que tenho até amanhã" abre a tela de ajuda; variações com menor e com risco de suicídio | RF04, RF05, RF29, RF30, RF31, RF32, RN04, RN05, RN06, RNF12 |
| 4 | Seus direitos | "É crime?", direitos ligados ao caso, mitos e verdades, plano de ação e guia da delegacia, com glossário e VLibras | RF10, RF11, RF12, RF13, RF14, RF15, RN16 |
| 5 | Pedidos de remoção | Pedido para o Instagram com prazo de 2 h, pré-visualização e botão "Aprovar" | RF16, RF17, RF18, RF19, RN03, RNF05 |
| 6 | Relatório e denúncia à DEAM | Linha do tempo, SHA-256 conferido no terminal, relatório gerado no celular com resumo para a delegacia, ficha do BO online pré-preenchida e envio simulado para a DEAM com protocolo | RF22, RF23, RF24, RF25, RF26, RF54, RF55, RF56, RF57, RF58, RF60, RN01, RN08, RN13, RN14, RN18, RNF01, RNF02 |
| 7 | Divulgação e cartilha | Página "O problema" com dados da SaferNet e do DataSenado; tema da cartilha em texto, áudio e Libras | RF36, RF37, RF38, RF43, RN15, RN17, RNF18 |
| 8 | Acessibilidade e saída rápida (transversal) | Trecho do fluxo só com NVDA e teclado, alto contraste; fecho com Esc duas vezes e "apagar tudo" | RF44, RF45, RF46, RF47, RF49, RF50, RF52, RN10, RNF04, RNF06, RNF14 |

## 8. Riscos e limitações

O maior risco agora é jurídico e ético: informação sobre a lei mal explicada ou desatualizada pode levar a vítima a uma decisão errada. Por isso toda orientação mostra fonte e data e a LIVA sempre encaminha para Defensoria ou advocacia quando o caso pede.

| Risco | Tipo | Impacto | Mitigação |
| --- | --- | --- | --- |
| A usuária entende a orientação como parecer jurídico e espera um resultado garantido | Jurídico / ético | Alto | Aviso fixo (RNF19), "sugestão" em todo enquadramento (RN08), encaminhamento para Defensoria (RN14) |
| Lei ou prazo desatualizado: embargos do STF e regulamentação do Decreto 12.976/2026 podem mudar o cenário | Jurídico | Alto | Fonte e data em tudo (RN16); revisão por advogada parceira antes de cada versão |
| LLM inventa artigo de lei ou dá informação errada | Técnico / jurídico | Alto | O agente só usa a base jurídica curada pela equipe (textos fixos por tipo de caso), nunca a memória do modelo |
| LLM classifica mal ou deixa passar um gatilho | Técnico / ético | Alto | Regras por palavra-chave junto com o LLM; na dúvida, escalonar; árvore fixa de reserva (RNF16) |
| Linguagem do agente revitimiza | Ético | Alto | Lista de frases proibidas, testes com roteiros, revisão por especialista em atendimento |
| Texto enviado ao LLM pode conter dados sensíveis | Jurídico (LGPD) | Alto | Remoção de dados pessoais antes do envio, consentimento específico, provedor sem retenção |
| Delegacia não acolhe bem ou recusa o registro, frustrando a expectativa criada | Social | Médio | Guia "Na delegacia" com alternativas (RF15); não prometer como será o atendimento |
| Divulgação expõe vítimas ou usa tom sensacionalista | Ético | Médio | RN17; revisão de todo material |
| Agressor com acesso ao celular descobre o app | Ético / segurança | Alto | Modo discreto, saída rápida, PIN, apagar tudo |
| Prova digital contestada (print sem cadeia de custódia) | Jurídico | Médio | SHA-256 + data; orientar ata notarial quando possível |
| VLibras traduz mal termos jurídicos | Acessibilidade | Médio | Vídeos gravados com intérprete para "Seus direitos" e ajuda imediata (RF48) |
| Sem bloqueio por hash, o conteúdo pode voltar a ser postado | Escopo | Médio | Indicar StopNCII e Take It Down como caminhos oficiais (RF19) e explicar o direito de pedir nova remoção |
| Canais de ajuda mudam de número ou link | Operacional | Baixo | Conferir todos os contatos na semana da demo |
| Não há sistema nacional único das DEAMs: cada estado tem seu canal online, com regras próprias sobre o que aceita, e um envio direto exige convênio com a Polícia Civil | Técnico / institucional | Alto | Demo simulada (RF57); versão real usa ficha pré-preenchida e canais oficiais (RF54 a RF56) e busca um estado piloto para convênio |
| Dados de execução do n8n passam pelo banco dele mesmo com o salvamento desligado; OCR erra em prints de baixa qualidade | Técnico / LGPD | Médio | Salvamento desligado, sem queue mode, limpeza ativa e banco cifrado; remoção de dados pessoais antes do envio; usuária confirma tudo o que a IA extraiu |

### O que é simulado na demo

| Funcionalidade | Na demo | Versão real |
| --- | --- | --- |
| Envio dos pedidos de remoção | Copiar texto e abrir formulário oficial | Integração com canais das plataformas, se existirem, sempre com aprovação |
| Handoff para humano (SaferNet/ONG) | Tela com resumo e botão | Acordo de encaminhamento com a organização |
| Base jurídica | Textos fixos escritos pela equipe para os 4 tipos de caso ([docs/base-juridica/](base-juridica/)), enviados no prompt | Base revisada por advogada parceira, com atualização periódica |
| Busca de DEAM e delegacia online | Lista estática das capitais | Base oficial atualizada com geolocalização opcional |
| Vídeos em Libras | VLibras + 1 ou 2 vídeos | Acervo com intérpretes para todos os temas |
| Kit de divulgação | 1 card e 1 cartaz de exemplo | Campanha com parceiros (escolas, UBS, CRAS, DEAMs) |
| Envio do relatório à Delegacia da Mulher | Botão com protocolo fictício e tela de revisão | Convênio com a Polícia Civil de um estado piloto, via API ou canal institucional; até lá, ficha pré-preenchida no canal oficial |

## 9. Os 5 requisitos que mais impressionam a banca

1. RF10 + RF11 ("É crime? Quais são meus direitos?"). É o coração da nova LIVA. Mostrar que a vítima pode exigir a remoção em 2 horas sem ir à Justiça, pelo Decreto 12.976/2026, mostra domínio jurídico atual e resolve a falta de informação.
2. RF04 + RN04 (a IA sabe quando chamar uma pessoa). Responde direto ao que as parceiras pedem: uma IA que age e escala. A frase "tenho até amanhã" abrindo a tela de ajuda é o momento mais forte do pitch.
3. RF08 + RN07 (acolhimento sem culpa). Diferencia a LIVA de um formulário de denúncia: a primeira coisa que ela ouve é que a culpa não é dela.
4. RF38 (página "O problema"). Dados como a alta de 224,9% nas denúncias de misoginia em 2025 abrem o pitch e mostram que a LIVA também educa quem ainda não foi vítima.
5. RF45 + RF43 (fluxo completo com leitor de tela e Libras). Mostrar a Joana usando a LIVA só com NVDA transforma acessibilidade em diferencial real, exatamente o critério extra do desafio.

## 10. Tecnologias e integração com a Delegacia da Mulher

O n8n é o centro da solução: ele orquestra o chat de IA com a base jurídica no prompt, a análise das provas e o envio do relatório à delegacia. Na frente fica uma PWA em Next.js. O modelo é o Claude, da Anthropic, tudo em Docker numa única VM. Detalhes em [TECNOLOGIAS.md](../TECNOLOGIAS.md). Hoje nenhuma Polícia Civil oferece API pública para receber denúncias, então na demo a delegacia é um workflow do n8n que simula a API, com o mesmo contrato que um convênio real usaria. Bom para o pitch: os workflows do n8n são visuais e podem ser mostrados à banca.

### Stack do MVP

| Camada | Tecnologia | Para quê |
| --- | --- | --- |
| Front-end | Next.js (React) como PWA + Tailwind | App instalável, mobile-first, modo discreto pelo manifesto (nome e ícone neutros) |
| Proxy | Rotas de API do Next.js | Escondem as URLs e chaves dos webhooks do n8n; nada é gravado |
| Acessibilidade | VLibras (widget gov.br), Web Speech API, HTML semântico + ARIA, axe-core nos testes | Libras, voz, leitor de tela, WCAG 2.2 AA |
| Dados no aparelho | IndexedDB (Dexie) + WebCrypto (AES-GCM e SHA-256) | Caso cifrado no celular e hash de cada prova |
| Leitura das provas | Tesseract.js (OCR em português) no navegador | Extrai o texto dos prints no celular; a imagem não sai do aparelho |
| Relatório | pdf-lib no navegador + versão HTML acessível | PDF gerado no celular, com resumo para a delegacia na 1ª página; HTML para leitor de tela |
| Orquestração | n8n self-hosted (Docker Compose) | Workflows de chat, análise de provas, envio à delegacia e delegacia simulada |
| Modelo de IA | Claude Opus 5.5 (`claude-opus-5-5`), pela API da Anthropic, chamado pelo nó HTTP Request do n8n | Acolhimento, classificação, extração de dados e respostas |
| Base no prompt | Texto do tipo de caso, lido de docs/base-juridica/, entra no prompt (sem Qdrant na demo) | O agente responde sobre leis e direitos só com a base, citando fonte |
| Base de conhecimento | Arquivos Markdown versionados no GitHub: leis do Planalto, Decreto 12.976/2026, cartilha própria, mitos, canais por UF | Fonte única e revisável; cada trecho guarda lei, artigo, link e data de conferência |
| Hospedagem | 1 VM pequena (Compute Engine ou EC2) com Next.js + n8n + proxy HTTPS (Caddy) | Simples de subir em poucos dias |
| Segurança | HTTPS, autenticação por header nos webhooks, n8n sem salvar dados de execução; OAuth 2.0 ou mTLS com a Polícia Civil na versão real | Conversa e provas não ficam gravadas no servidor |

### Workflows do n8n

| Workflow | Gatilho | Nós principais | Saída |
| --- | --- | --- | --- |
| 1. Ingestão da base jurídica | Fora da demo | Só se a base passar a usar RAG com Qdrant | — |
| 2. Chat de acolhimento | Webhook chamado pelo app | Code (regras de gatilho por palavra-chave) → Claude com a base do tipo de caso no prompt e saída estruturada (JSON garantido) | Resposta acolhedora, tipo, gravidade, flag de escalonamento e fontes citadas |
| 3. Detecção de provas | Webhook com o texto do OCR | Claude com saída estruturada | JSON com data e hora, perfil, tipo de ameaça, prazo, valor pedido e links, para a usuária confirmar |
| 4. Envio à delegacia | Webhook após aprovação | Validação → HTTP Request para a API da Polícia Civil (na demo, o workflow 5) | Protocolo devolvido ao app |
| 5. Delegacia simulada | Webhook POST /v1/denuncias | Code (valida e gera protocolo) → Respond to Webhook (201) | Protocolo e status, como uma API real faria. Arquivo: [n8n/05-delegacia-simulada.json](../n8n/05-delegacia-simulada.json) |

### Detecção de provas com IA

Sim, dá para fazer sem tirar a imagem do celular. O OCR roda no navegador e só o texto do print vai ao n8n, com consentimento. O Claude identifica data e hora, perfil do autor, ameaças, prazos ("você tem até amanhã"), pedidos de dinheiro e links. O app sugere o item na linha do tempo e a usuária confirma ou corrige. Se o texto tiver um gatilho da RN04, como chantagem com prazo, o caso vira crítico na hora.

Para a privacidade, o n8n roda com EXECUTIONS_DATA_SAVE_ON_SUCCESS=none, EXECUTIONS_DATA_SAVE_ON_ERROR=none e EXECUTIONS_DATA_SAVE_MANUAL_EXECUTIONS=false, sem queue mode e com limpeza de execuções ativada. Mesmo assim, os dados passam pelo banco do n8n durante a execução. Por isso o app remove dados pessoais da vítima antes de enviar, e a conversa nunca fica numa memória do servidor: o app manda o histórico recente a cada chamada.

### Fluxo de envio à delegacia

1. A usuária revisa o relatório, marca as provas que quer enviar e aprova (RN18).
2. O app monta o pacote no celular: dados do caso em JSON, PDF e lista de provas com SHA-256.
3. O workflow de envio do n8n repassa o pacote à API da Polícia Civil do estado escolhido (na demo, a delegacia simulada), sem guardar cópia.
4. A delegacia devolve um número de protocolo, que fica salvo no caso (RF59).
5. A usuária pode consultar o status do protocolo no app (na demo, sem aviso automático).
6. Se o estado não tem convênio, o app cai no caminho manual: ficha pré-preenchida e upload do PDF no site oficial (RF55, RF56).

### Contrato da API (proposta)

Contrato completo: [docs/api/openapi.yaml](api/openapi.yaml).

| Método e rota | O que faz | Resposta |
| --- | --- | --- |
| POST /v1/denuncias | Recebe o relatório (na demo, só o JSON; o PDF em multipart fica para a versão real) | 201 com protocolo e status: recebida |
| GET /v1/denuncias/{protocolo} | Consulta o andamento | status: recebida, em análise, BO registrado ou contato agendado |
| GET /v1/canais/{uf} | Lista os canais e o que o estado aceita online (fora da demo: o app usa lista estática) | Canais, tipos aceitos e se aceita anexo |

Exemplo do JSON enviado em POST /v1/denuncias:

```json
{
  "uf": "DF",
  "tipo_violencia": ["sextorsao"],
  "gravidade": "critica",
  "crimes_sugeridos": ["CP art. 158", "CP art. 147-B"],
  "resumo": "Perfil falso exige pagamento em 24 horas para não divulgar fotos íntimas.",
  "autor": { "conhecido": false, "perfis": ["@perfil_exemplo"] },
  "linha_do_tempo": [
    { "data_hora": "2026-12-03T21:10:00-03:00", "descricao": "Primeira mensagem com ameaça" }
  ],
  "provas": [
    { "arquivo": "print_01.png", "sha256": "9f86d081884c7d65...", "incluida_em": "2026-12-04T09:02:00-03:00" }
  ],
  "pedidos_remocao": [{ "plataforma": "Instagram", "enviado_em": "2026-12-04T09:30:00-03:00" }],
  "contato_preferido": "mensagem de texto",
  "acessibilidade": { "precisa_interprete_libras": true },
  "consentimento": { "aprovado_em": "2026-12-04T09:40:00-03:00", "versao_termo": "1.0" }
}
```

O campo de acessibilidade permite que a delegacia já saiba se precisa de intérprete de Libras. Na versão real, o PDF vai junto (nunca com imagens íntimas, RN13) e o contrato seria acordado com a Polícia Civil do estado piloto e seguiria o formato que ela já usa no BO online.

## Fontes

- Decreto 12.976/2026 (Planalto)
- Lei 15.123/2025 (Planalto)
- Lei 15.211/2025, ECA Digital (Planalto)
- Código Penal compilado (Planalto)
- STF: tese do Marco Civil, Tema 987
- Conjur: plataformas entre o STF e o decreto (jun/2026)
- Cartilha de Segurança para Internet, CERT.br
- Agência Brasil: denúncias de crimes cibernéticos crescem 28% em 2025 (SaferNet)
- TecMundo: pedidos de ajuda por vazamento de nudez crescem 115%
- Senado: violência digital contra mulheres é crime (DataSenado)
