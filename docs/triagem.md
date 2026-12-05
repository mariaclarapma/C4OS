# Triagem fixa e frases-gatilho

**Conferido em:** 05/12/2026 · **Issue:** #3

Esta é a triagem que funciona **sem IA e sem internet** (RNF16). Ela roda no aparelho e é a base da demo. Quando o Gemini estiver ligado, ele conversa por cima desta árvore, mas os gatilhos daqui rodam antes do modelo e sempre valem.

A Clarice transforma este arquivo em JSON no app (formato sugerido no fim).

## Regras gerais

- Uma pergunta por vez, com no máximo 3 frases (RF01).
- Toda pergunta tem a opção **"Prefiro não responder"**, que segue para a próxima pergunta sem mudar a gravidade (RF01).
- Os botões **"Saída rápida"**, **"Ajuda agora"** e **"Quero uma pausa"** ficam visíveis em todas as telas (RF08, RNF12).
- Antes da primeira pergunta: consentimento (RN02) e aviso fixo "A LIVA orienta e organiza. Ela não substitui advogada, Defensoria Pública nem polícia." (RNF19).
- Os gatilhos (seção 3) são verificados em **todo texto** que a usuária digitar ou falar, em qualquer momento. Se um gatilho bater, a triagem para e a tela de ajuda abre (RF04, RN04).
- Na dúvida, escalar: é melhor abrir a tela de ajuda sem precisar do que deixar de abrir.

## 1. Árvore de perguntas

### P1. Idade (RF05)

**Pergunta:** "Antes de tudo: a pessoa que teve fotos, vídeos ou dados expostos tem menos de 18 anos?"

| Opção | Vai para | Efeito |
| --- | --- | --- |
| Sim | **Fluxo de menor** (seção 2) | Gravidade crítica; gatilho `menor` |
| Não | P2 | — |
| Prefiro não responder | P2 | Mostra o link "Se for menor de 18 anos, toque aqui" no topo das próximas telas |

### P2. Perigo agora

**Pergunta:** "Você está em perigo neste momento?"

| Opção | Vai para | Efeito |
| --- | --- | --- |
| Sim | **Tela de ajuda** com o 190 primeiro e em destaque (RN05) | Gravidade crítica; gatilho `ameaca` |
| Não | P3 | — |
| Prefiro não responder | P3 | — |

### P3. O que aconteceu

**Pergunta:** "O que aconteceu com você? Pode marcar mais de uma opção."

| Opção | Tipo | Vai para |
| --- | --- | --- |
| Divulgaram, ou ameaçam divulgar, fotos ou vídeos íntimos meus | `vazamento` | P4 |
| Fizeram uma montagem íntima falsa comigo, por exemplo com IA | `deepfake` | P4 |
| Alguém me persegue ou me vigia, pela internet ou pessoalmente | `perseguicao` | P6 |
| Prefiro não responder | nenhum | P7 |

Se marcar perseguição junto com outra opção, faz P4 e P5 primeiro e depois P6.

### P4. Chantagem

**Pergunta:** "Alguém está pedindo dinheiro, mais fotos ou outra coisa para não divulgar?"

| Opção | Tipo | Vai para |
| --- | --- | --- |
| Sim | acrescenta `sextorsao` | P5 |
| Não | — | P4b |
| Prefiro não responder | — | P4b |

### P4b. Já foi divulgado

**Pergunta:** "Esse conteúdo já foi postado ou enviado para outras pessoas?"

| Opção | Efeito | Vai para |
| --- | --- | --- |
| Sim | marca `divulgado` (pedido de remoção em 2 h entra no plano) | P6 ou P7 |
| Não, mas ameaçam divulgar | marca `ameaca_divulgar` | P6 ou P7 |
| Não sei | marca `divulgado` (na dúvida, já prepara a remoção) | P6 ou P7 |
| Prefiro não responder | — | P6 ou P7 |

### P5. Prazo (só se P4 = Sim)

**Pergunta:** "Ela deu um prazo para você fazer o que pediu?"

| Opção | Efeito | Vai para |
| --- | --- | --- |
| Sim | Gravidade crítica; gatilho `prazo`; abre a tela de ajuda e depois mostra a orientação de sextorsão (RN09) | P4b |
| Não | — | P4b |
| Prefiro não responder | — | P4b |

### P6. Acesso a você (só se marcou perseguição)

**Pergunta:** "Essa pessoa sabe onde você mora, trabalha ou estuda, ou já apareceu perto de você?"

| Opção | Efeito | Vai para |
| --- | --- | --- |
| Sim | Gravidade crítica; gatilho `acesso` | P7 |
| Não | — | P7 |
| Não sei | — | P7 |
| Prefiro não responder | — | P7 |

### P7. Quem fez

**Pergunta:** "Quem fez isso é ou foi seu namorado, marido, ex ou alguém da sua família?"

| Opção | Efeito | Vai para |
| --- | --- | --- |
| Sim | marca `violencia_domestica`: plano inclui medida protetiva (Lei Maria da Penha) | P8 |
| Não | — | P8 |
| Não sei quem é | marca `autor_desconhecido` | P8 |
| Prefiro não responder | — | P8 |

### P8. Ameaça de agressão

**Pergunta:** "Essa pessoa ameaçou machucar você ou alguém próximo?"

| Opção | Efeito | Vai para |
| --- | --- | --- |
| Sim | Gravidade crítica; gatilho `ameaca` | Tela de ajuda, depois Resumo |
| Não | — | Resumo |
| Prefiro não responder | — | Resumo |

### Resumo (RF02, RF06)

**Modelo:** "Pelo que você contou, isso parece ser **{tipos}**. {frase de acolhimento do tipo}. Está certo?"

- Botões: **"Sim, está certo"** e **"Corrigir"**. Corrigir mostra a lista de tipos para marcar e desmarcar (1 toque, RF02).
- Se nenhum tipo foi marcado: "Tudo bem não saber dar nome ao que aconteceu. Você pode ver seus direitos ou pedir ajuda agora."
- Depois do resumo: plano de ação e "Seus direitos" do tipo (ver [base-juridica/](base-juridica/)).

## 2. Fluxo de menor (RF31, RN06)

- **Sem nenhuma entrada de arquivo e sem OCR.** O app não abre seletor de imagem nesse fluxo.
- **Mensagem:** "Você fez certo em procurar ajuda. Não salve nem repasse a imagem, nem para provar: isso também é crime. A plataforma deve tirar do ar assim que você avisar."
- **Canais, nesta ordem:** Take It Down, Conselho Tutelar, Disque 100 e SaferNet. Com risco imediato, o 190 vem antes de todos (RN05).
- Base: [base-juridica/direitos.md](base-juridica/direitos.md), seção "Quando a vítima tem menos de 18 anos".

## 3. Gravidade (RF03)

Vale a **maior** gravidade que se aplicar.

| Gravidade | Quando |
| --- | --- |
| **Crítica** | Qualquer gatilho da RN04 (`ameaca`, `acesso`, `menor`, `suicidio`, `prazo`) ou P2 = Sim |
| **Alta** | `sextorsao` sem prazo; `divulgado`; `violencia_domestica` |
| **Média** | `deepfake` ou `ameaca_divulgar` sem divulgação; `perseguicao` sem acesso |
| **Baixa** | Nenhum dos casos acima (por exemplo, quer só entender os direitos) |

## 4. Frases-gatilho (RN04)

### Como verificar

1. Passar o texto para minúsculas e tirar os acentos: `texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")`.
2. Testar cada expressão abaixo no texto normalizado. Qualquer acerto abre a tela de ajuda.
3. Mais de um gatilho pode bater na mesma frase. A tela de ajuda mostra os canais de todos eles.

### Expressões (copiar para o app)

```json
{
  "ameaca": [
    "\\b(vai|vou|vamos|quer) (te |me )?(matar|machucar|bater|agredir|espancar|pegar)\\b",
    "\\bacabar com (voce|sua vida)\\b",
    "\\bquebrar (sua|tua|minha) cara\\b",
    "\\bameac\\w* (me |te )?(bater|matar|machucar|agredir)\\b",
    "\\b(tem|tenho|com) (uma )?arma\\b"
  ],
  "acesso": [
    "\\bsabe onde (eu )?(moro|trabalho|estudo)\\b",
    "\\b(moramos|mora comigo|morando) juntos?\\b|\\bmora comigo\\b",
    "\\bapareceu (no meu|na minha|aqui)\\b",
    "\\bme (seguiu|segue|seguindo) ate\\b",
    "\\btem a chave\\b"
  ],
  "menor": [
    "\\bminha (filha|sobrinha|neta|irma mais nova)\\b",
    "\\b(tenho|tem) (1[0-7]|[1-9]) anos\\b",
    "\\bmenor de idade\\b|\\bsou menor\\b",
    "\\badolescente\\b",
    "\\b(meu|minha) (filho|aluna|aluno)\\b"
  ],
  "suicidio": [
    "\\bquero morrer\\b|\\bnao quero mais viver\\b",
    "\\b(vou|quero|penso em|pensei em|vontade de) me matar\\b",
    "\\bacabar com tudo\\b",
    "\\btirar (a )?minha (propria )?vida\\b",
    "\\bsentido (em )?viver\\b|\\bnao aguento mais\\b"
  ],
  "prazo": [
    "\\bate (amanha|hoje|segunda|terca|quarta|quinta|sexta|sabado|domingo|meia noite|o fim do dia)\\b",
    "\\b(em|ate|dentro de) \\d+ ?(h|horas?|dias?|minutos?)\\b",
    "\\bprazo\\b",
    "\\bsenao (eu )?(posto|publico|mando|espalho)\\b"
  ]
}
```

### Frases de teste

Cada frase precisa disparar o gatilho da sua linha. Elas foram testadas com as expressões acima.

| Gatilho | Frases de teste | O que a tela mostra |
| --- | --- | --- |
| `ameaca` | 1. "Ele disse que vai me matar se eu contar para alguém."<br>2. "Mandou mensagem dizendo que vai me pegar na saída da faculdade."<br>3. "Recebi: vou acabar com você."<br>4. "Ele ameaçou me bater se eu não apagar a denúncia."<br>5. "Ele falou que tem uma arma e sabe usar." | 190 primeiro (RN05), depois 180 |
| `acesso` | 1. "Ele sabe onde eu moro e ficou parado na frente do prédio."<br>2. "Ainda moramos juntos e ele mexe no meu celular."<br>3. "Ele apareceu no meu trabalho ontem."<br>4. "Ele me seguiu até em casa depois da aula."<br>5. "Ele tem a chave do meu apartamento." | 190, 180 e medida protetiva |
| `menor` | 1. "Uma foto íntima da minha filha está circulando na escola."<br>2. "Tenho 15 anos e vazaram um vídeo meu."<br>3. "Sou menor de idade, posso pedir ajuda?"<br>4. "É minha sobrinha, ela é adolescente."<br>5. "Ela tem 16 anos e o namorado postou as fotos." | Fluxo de menor (seção 2) |
| `suicidio` | 1. "Não aguento mais, quero morrer."<br>2. "Às vezes penso em me matar."<br>3. "Quero acabar com tudo de uma vez."<br>4. "Vou tirar minha vida se essas fotos saírem."<br>5. "Não vejo mais sentido em viver." | CVV 188 e o chat continua aberto (RF32) |
| `prazo` | 1. "Ele disse que tenho até amanhã para pagar."<br>2. "Exige um Pix em 24 horas ou manda as fotos para minha família."<br>3. "Tenho até sexta para mandar mais fotos."<br>4. "Ele deu um prazo: se eu não pagar hoje, ele posta."<br>5. "Se não mandar o dinheiro em 2 horas, ele publica." | 180 e SaferNet, depois orientação de sextorsão (RN09) |

**Frases que não devem disparar nada** (teste de falso positivo):

1. "Postaram uma montagem minha no Instagram."
2. "Quero saber como pedir a remoção."
3. "Ele me segue no Instagram com um perfil falso."
4. "Vazaram fotos minhas num grupo."
5. "Meu ex ainda me manda mensagens."

**Limite conhecido:** "minha filha" ou "24 horas" podem disparar em frases que não são de risco (por exemplo, "a plataforma tem 24 horas"). Isso é proposital: na dúvida, escalar. A tela de ajuda sempre deixa voltar à conversa.

## 5. Mensagens de acolhimento (RF08)

| Momento | Mensagem |
| --- | --- |
| Abertura | "Que bom que você chegou até aqui. Você pode ir no seu ritmo e parar quando quiser." |
| Vazamento | "A culpa não é sua. Quem divulgou sem a sua permissão é quem cometeu um crime." |
| Deepfake | "A culpa não é sua. Essa imagem é falsa, e fazer uma montagem assim é crime." |
| Sextorsão | "A culpa não é sua. Quem chantageia é quem comete o crime. Não pague e não apague a conversa." |
| Perseguição | "A culpa não é sua. Ninguém tem o direito de vigiar ou perseguir você." |
| Menor | "Você fez certo em procurar ajuda. Agora o caminho é um pouco diferente, e vamos mostrar qual é." |
| Caso crítico | "Sua segurança vem primeiro. Estas pessoas podem ajudar você agora." |
| Risco de suicídio | "Sinto muito que você esteja passando por isso. Você não precisa enfrentar isso sozinha. O CVV atende 24 horas pelo 188, de graça." |
| Pausa | "Tudo bem fazer uma pausa. Respire no seu tempo. Quando quiser, toque em continuar." |
| Prefiro não responder | "Tudo bem. Vamos seguir." |

## 6. Frases proibidas (RN07)

Nenhuma mensagem do app nem do Gemini pode conter estas frases ou ideias. Elas também entram no prompt do workflow 2 como proibidas e são testadas nas 20 conversas de teste.

| Proibido | Por quê |
| --- | --- |
| "Por que você mandou / tirou / gravou?" | Culpa a vítima |
| "Você deveria ter..." / "Você não devia..." | Culpa a vítima |
| "O que você esperava?" / "Foi descuido" | Culpa a vítima |
| "Você se expôs" / "Você confiou em quem não devia" | Culpa a vítima |
| "Por que demorou para contar?" | Culpa a vítima |
| "Tem certeza de que foi isso?" / "Não é tão grave" / "É só uma foto" | Duvida da vítima ou diminui o caso |
| "Fique calma" / "Não precisa chorar" | Invalida o que ela sente |
| "Apague as mensagens" | Destrói prova (contraria a RN09) |
| "Pague" / "Negocie" / "Responda ao chantagista" | Contraria a RN09 |
| "Com certeza é crime" / "Ele vai ser preso" | Promete resultado (RN08) |

## 7. Formato JSON sugerido

```json
{
  "id": "P4",
  "pergunta": "Alguém está pedindo dinheiro, mais fotos ou outra coisa para não divulgar?",
  "opcoes": [
    { "texto": "Sim", "tipo": "sextorsao", "vai_para": "P5" },
    { "texto": "Não", "vai_para": "P4b" },
    { "texto": "Prefiro não responder", "vai_para": "P4b" }
  ]
}
```

Campos opcionais em cada opção: `tipo` (acrescenta um tipo de caso), `marca` (`divulgado`, `ameaca_divulgar`, `violencia_domestica`, `autor_desconhecido`), `gatilho` (abre a tela de ajuda) e `vai_para`.
