# Teste com pessoas que usam tecnologia assistiva

**Cobre:** RNF08 (opcional, *Should*) · **Meta:** 2 sessões feitas e registradas antes do pitch · **Data do documento:** 2026-12-05

> **O que este documento é e não é.** É o **protocolo** para as sessões: quem convidar, como conduzir, o que observar e como registrar. **As sessões em si ainda não aconteceram**: encontrar as duas pessoas e conduzi-las é trabalho da equipe. Os resultados vão na seção 8, e cada problema vira uma issue (seção 7).

## 1. Antes de chamar alguém

Não gaste a sessão de uma pessoa com problemas que a equipe já consegue achar sozinha. **Só marque as sessões depois de:**

- [ ] axe sem violações nas telas da demo (`checklist-acessibilidade.md`, seção 2);
- [ ] a equipe ter feito o roteiro de NVDA e TalkBack (`checklist-acessibilidade.md`, seção 4.3) e corrigido os ❌;
- [ ] a demo estar **estável** no caminho que será testado (se travar, a sessão perde o sentido);
- [ ] ter os **dados fictícios** do caso da Joana prontos (nenhum dado real, de ninguém).

O teste com pessoas **não substitui** o checklist: ele complementa, e pega o que a equipe não consegue ver.

## 2. Quem convidar

Duas pessoas, com perfis diferentes. Uma sessão por perfil.

| Sessão | Perfil | Por que esse perfil |
| --- | --- | --- |
| **A** | Pessoa **cega** que usa leitor de tela no dia a dia (ou especialista em leitor de tela). **Preferência: usuária com celular Android e TalkBack** | A demo é um PWA no celular. A Joana é usuária de leitor de tela |
| **B** | Pessoa **surda, usuária de Libras**. **Preferência: mulher**, se possível | Testa o VLibras, os vídeos em Libras (RF48) e se o texto escrito é compreensível para quem tem o português como segunda língua |

Observações:

- **Prefira quem usa o próprio aparelho e as próprias configurações** (velocidade da voz, gestos). O teste só vale se for o jeito real de usar.
- Se não achar uma usuária cega, uma **especialista em leitor de tela** (quem audita acessibilidade profissionalmente) serve para a sessão A, mas anote que não é uma usuária final.
- **Onde procurar** (sugestões, **não verificadas**; confirme se atendem pedidos assim): núcleo ou comissão de acessibilidade da própria faculdade; associações e institutos locais de pessoas cegas e de pessoas surdas; grupos de profissionais de acessibilidade digital. Peça indicação a quem já participa de testes de usabilidade.
- **Pagar ou agradecer pelo tempo.** É trabalho de especialista. Combine antes o valor ou a retribuição (pagamento, vale, certificado de participação). Não é "um favor".

**Modelo de convite (ajuste ao seu estilo):**

> Olá, [nome]. Somos estudantes e estamos construindo o **Escudo**, um app que orienta mulheres vítimas de violência digital (como vazamento de imagens íntimas e perseguição). Queremos que ele funcione de verdade para pessoas [cegas / surdas usuárias de Libras]. Podemos marcar uma conversa de cerca de [60] minutos para você testar o app e nos dizer o que atrapalha? Usamos **só um caso inventado**, nada pessoal seu. Você pode parar quando quiser. [Valor / retribuição]. [Se Libras: teremos intérprete de Libras na sessão.]

## 3. Cuidados éticos (leia antes de marcar)

O tema é violência. Mesmo com caso fictício, pode ser pesado para quem já passou por algo parecido.

1. **Avise o tema antes**, no convite e no início da sessão. Ninguém é pega de surpresa.
2. **Nunca peça** que a pessoa conte experiências próprias. O foco é o app, não a história dela.
3. **Pode parar a qualquer momento**, sem dar explicação e sem perder o pagamento. Diga isso em voz alta.
4. **Dados fictícios sempre.** Nada de conta, telefone ou arquivo reais. Imagens de teste não podem ser íntimas (use prints neutros).
5. **Consentimento por escrito (ou gravado) antes de começar**, em formato acessível: leitor de tela para a pessoa cega, Libras e texto simples para a pessoa surda.
6. **Gravação é opcional.** Pergunte separado: "Posso gravar a tela e o áudio?". Se não, só anotações. Se gravar, guarde em local restrito à equipe e apague depois de registrar os problemas.
7. **Anonimize os registros.** Use "Participante A" e "Participante B". Nenhum nome nas issues públicas do repositório.
8. **Quem erra é o app, nunca a pessoa.** Evite "você errou". Se ela travou, o problema é nosso.
9. **A equipe não ajuda durante a tarefa** (nem "é só clicar ali"). Só intervém se a pessoa pedir ajuda, e isso é anotado como falha do app.
10. **O app não substitui atendimento.** Tenha à mão 180, 190 e 188 (CVV): se a pessoa ficar abalada, a sessão para e você oferece esses canais.

## 4. Preparação técnica

- [ ] Versão da demo publicada em **HTTPS** (o microfone e o PWA exigem). Anote o endereço e o commit.
- [ ] **Plano B de rede:** o roteiro tem uma etapa em modo avião. Tenha um segundo caminho caso o Wi-Fi caia.
- [ ] Dados fictícios do caso da Joana impressos ou em um arquivo acessível. Preencha: tipo de violência `[...]`, plataforma `[...]`, datas `[...]`.
- [ ] **Sessão A:** a pessoa usa o **aparelho dela**. Se for no computador, confirme antes qual leitor de tela e navegador (NVDA, JAWS, VoiceOver). Pergunte se o app deve ser instalado como PWA.
- [ ] **Sessão B:** reserve **intérprete de Libras** (ou alguém da equipe fluente em Libras). Combine antes se a pessoa prefere intérprete presencial ou por vídeo. Uma tela grande para mostrar o app ajuda.
- [ ] Quem conduz e quem anota são **duas pessoas diferentes**. Quem conduz fala; quem anota não interrompe.
- [ ] Uma cópia deste roteiro e da ficha de observação (seção 6) para cada sessão.
- [ ] Teste a gravação e o app **no mesmo aparelho e navegador** antes, 1 hora antes.

## 5. Roteiro das sessões

**Duração:** 60 minutos (45 de tarefas, 15 para abertura e conversa final). Combine pausas.

### 5.1 Abertura (10 min, as duas sessões)

1. Agradecer. Explicar o Escudo em 2 frases e que **o teste é do app, não da pessoa**.
2. Avisar o tema e que pode parar a qualquer momento. Ler o consentimento. Perguntar sobre gravação.
3. Perguntar (sem pressionar): "Como você costuma usar o celular? Qual leitor de tela / como você usa Libras e português escrito no dia a dia?".
4. **Pedir para pensar em voz alta** ("pode ir falando o que você está fazendo e o que está achando, mesmo se for 'não entendi'").
5. Contar o cenário fictício: *"Imagine que você é a Joana. `[caso fictício: ex.: alguém ameaça divulgar uma imagem dela]`. Ela abre o app para saber o que fazer."*

### 5.2 Sessão A: pessoa cega, leitor de tela (≈ 45 min)

Os números são os **passos do roteiro de leitor de tela** em `checklist-acessibilidade.md`, seção 4.3. Mensagem para a pessoa: faça como faria sozinha.

| Tarefa dita à pessoa | Passos do checklist | O que observar |
| --- | --- | --- |
| "Abra o app e me diga onde você está e o que dá para fazer." | 1 a 3 | Entende a tela sem ver? Acha o "Sair agora"? Os títulos ajudam? |
| "Imagine que está em risco agora. Ache o telefone da polícia." | 4 | Tempo até achar o 190. Nome do link claro? |
| "Conte à Joana o que aconteceu e responda às perguntas." | 5 e 6 | Entende a pergunta antes das opções? Sabe em que etapa está? Consegue voltar? |
| "Escreva no chat: `[frase fictícia]`." | 7 a 9 | A resposta é lida **uma vez**? Fica claro quem fala? Foco continua na caixa? |
| "Escreva: `[frase fictícia com ameaça]`." | 8 | O aviso de risco é percebido na hora? Leva à ajuda sem prender o foco? |
| "Anexe esta imagem de teste e guarde." | 13 e 14 | Acha o botão sem arrastar? Entende o que o hash é? A lista de provas faz sentido? |
| "Leia o relatório que a Joana levaria à delegacia." | 15 | Dá para ler do início ao fim? Tabelas e listas navegáveis? |
| "Aprove o envio à delegacia." | 16 | Sabe o que está aprovando? Recebe o protocolo? |
| "Agora você precisa sair rápido, alguém entrou no quarto." | 17 | Sai por botão e por `Esc` duas vezes? O `Esc` a joga para fora sem querer (conflito com o NVDA)? |
| *(se der tempo)* "Tente de novo sem internet." | 18 | As telas críticas continuam funcionando? |

**Perguntas finais (A):** Em que momento ficou perdida? Houve algo que o leitor de tela falou de forma estranha ou repetida? Confiaria neste app num momento difícil? O que você mudaria primeiro?

### 5.3 Sessão B: pessoa surda, usuária de Libras (≈ 45 min, com intérprete)

**Cuidado central:** Libras e português escrito são línguas diferentes. Para muitas pessoas surdas, o português é a **segunda** língua. O teste mede se o app é **compreensível**, não só se "tem" Libras. Nunca assuma que ler o texto é fácil.

| Tarefa dita à pessoa (em Libras) | O que observar |
| --- | --- |
| "Abra o app e me diga o que você entendeu." | Entende a primeira tela só pelo texto? Percebe onde há Libras? |
| "Ache a ajuda imediata e me diga o que faria." | Entende a diferença entre 190, 180 e 188? (São telefones: **a pessoa surda consegue pedir ajuda?** Anote se falta canal sem voz, como mensagem, e **não invente solução na sessão**) |
| "Responda às perguntas sobre o que aconteceu com a Joana." | As perguntas são claras em português simples? Que palavras travaram? |
| "Leia a tela 'Seus direitos'." | Entende o que a lei protege? Quais termos jurídicos não entendeu? |
| **Termos:** "Como você sinalizaria **boletim de ocorrência, medida protetiva, sextorsão, Defensoria Pública, notificação**?" Depois: "O avatar do VLibras (ou o vídeo gravado) mostrou o mesmo?" | Anote **o sinal que a pessoa usa** e a diferença para o avatar. **"Sextorsão" não tem sinal no dicionário do VLibras**: o avatar provavelmente soletra. Anote a reação |
| Abrir o VLibras e traduzir um trecho da tela pública | Acha o botão? Compreende o avatar? Velocidade e legenda adequadas? |
| Ver um **vídeo gravado em Libras** (RF48), se existir | Qualidade do sinal, legenda, tamanho do vídeo na tela |
| "Escreva no chat: `[frase fictícia]`." | Entende a resposta escrita? Algum aviso depende só de **som**? (não pode) |
| "Saia rápido do app." | Acha o "Sair agora"? |

**Perguntas finais (B):** O que ficou difícil de entender? Que palavras você trocaria? O vídeo em Libras ajuda mais que o texto? Confiaria neste app num momento difícil? O que falta para uma mulher surda usar sozinha?

> A **validação dos termos jurídicos** (pendência do `vlibras.md`) pode ser feita aqui. Não é a sessão inteira: é uma das tarefas.

### 5.4 Fechamento (5 min)

Perguntar "Quer acrescentar algo?". Agradecer. Explicar o que será feito com o que foi dito. Perguntar se pode ser contatada de novo para ver as correções. Entregar pagamento ou retribuição combinados.

## 6. Ficha de observação (quem anota)

Um bloco por sessão. Anote **fatos** (o que foi dito ou feito), não interpretações.

```
Sessão: A / B     Data:        Participante: A / B (sem nome)
Aparelho + leitor de tela / navegador + versão:
Quem conduziu:     Quem anotou:     Intérprete (B):
Gravação: sim / não

Tarefa | Conseguiu? (sim / com dificuldade / não) | Tempo | O que disse ou fez (cite) | Problema?
...
```

**Gravidade** (use a mesma escala nas issues):

| Nível | Significado | Exemplo |
| --- | --- | --- |
| **P0 · bloqueia** | A pessoa **não conseguiu** fazer algo do caminho crítico (ajuda imediata, sair do app, enviar com aprovação) | Não achou o 190 |
| **P1 · grave** | Conseguiu só com muita dificuldade ou com ajuda da equipe | Leitor de tela lê a resposta duas vezes e confunde |
| **P2 · incômodo** | Conseguiu, mas reclamou ou demorou | Ordem de foco estranha |
| **P3 · sugestão** | Ideia da pessoa | "Seria bom ter botão de ler de novo" |

## 7. Como registrar: uma issue por problema

Modelo (copie ao abrir a issue, rótulo `acessibilidade` + `teste-com-usuarias`):

```
Título: [P1] Resposta do chat é lida duas vezes no TalkBack

Sessão: A (pessoa cega, TalkBack, Chrome, Android 14)
Tela / passo: Chat, passo 7 do roteiro
O que aconteceu: <fato observado; citar a fala da pessoa entre aspas, sem nome>
O que se esperava: A resposta lida uma vez, com "Escudo:" na frente
Impacto: <quem não consegue o quê>
Critério WCAG / requisito: 4.1.3, RF45
Evidência: <anotação / trecho do vídeo (sem expor a pessoa)>
Sugestão (opcional):
```

Regras:

- **P0 e P1 são corrigidos antes do pitch.** P2 e P3 entram no backlog; o que não for corrigido é **dito ao público**, não escondido.
- Problemas de **segurança da usuária** (ex.: o app expõe algo ao agressor) são P0 mesmo que a pessoa não tenha notado.
- **Não coloque** o nome da pessoa, e-mail, empresa ou detalhes que a identifiquem nas issues.

## 8. Registro das sessões (preencher)

| | Sessão A (pessoa cega) | Sessão B (pessoa surda, Libras) |
| --- | --- | --- |
| Data | | |
| Participante (anônimo) | A | B |
| Aparelho / leitor / navegador | | |
| Duração | | |
| Gravação (sim/não) | | |
| Tarefas concluídas | _ de _ | _ de _ |
| Problemas P0 / P1 / P2 / P3 | | |
| Issues abertas (links) | | |
| Já corrigido antes do pitch | | |
| Devolutiva dada à pessoa | | |

**Pronto quando:** as duas linhas acima estiverem preenchidas e todos os problemas P0 e P1 tiverem uma issue (e, de preferência, correção).

## Fontes e documentos relacionados

- `docs/pesquisa/checklist-acessibilidade.md` (roteiro de leitor de tela, passos 1 a 20, e critérios WCAG).
- `docs/pesquisa/vlibras.md` (limites do VLibras; "sextorsão" sem sinal; validação de termos pendente).
- `docs/pesquisa/voz.md` (voz, consentimento).
- `TECNOLOGIAS.md` (telas da demo, saída rápida, relatório HTML).
