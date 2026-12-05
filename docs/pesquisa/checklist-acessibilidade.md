# Checklist de acessibilidade da demo

**Cobre:** RNF06, RF45 (leitor de tela), RF46 (teclado e foco), RF47 (contraste e fonte) · **Nível:** WCAG 2.2 AA · **Data:** 2026-12-05

**Para quem é:** quem constrói as telas (Clarice). Use a seção 1 enquanto programa, a seção 2 antes de abrir cada PR, e as seções 3 e 4 antes da demo. A seção 5 explica como o chat deve ser anunciado pelo leitor de tela.

> **Automático não basta.** No axe-core 4.14.1, **só uma regra** (`target-size`) tem a marca de WCAG 2.2 AA (conferi no código). Foco não encoberto, arrastar, ajuda consistente e autenticação acessível **não são testados por ferramenta**. Por isso o roteiro manual com NVDA e TalkBack (seção 4) é obrigatório, como já diz o `TECNOLOGIAS.md`.

## 1. Checklist por critério

Marque conforme constrói. A coluna **Ferramenta** diz se o axe pega o problema ou se só o teste manual pega.

### Estrutura e leitor de tela (RF45)

| ☐ | O que verificar | WCAG | Ferramenta |
| --- | --- | --- | --- |
| ☐ | `<html lang="pt-BR">` | 3.1.1 | axe |
| ☐ | Um `<h1>` por tela, títulos em ordem (h1 → h2 → h3), sem pular nível por estética | 1.3.1 | axe (aviso) + manual |
| ☐ | Marcos: `<header>`, `<main>` (um só), `<nav>` quando houver. Todo conteúdo dentro de um marco | 1.3.1 | axe (aviso) |
| ☐ | Todo botão, link e ícone tem **nome acessível** que diz o que faz ("Ligar 190, Polícia Militar", não "clique aqui" nem só ícone) | 4.1.2, 2.4.4 | axe |
| ☐ | Todo campo tem `<label>` visível ligado ao campo (`htmlFor`/`id`). Placeholder não substitui label | 1.3.1, 3.3.2 | axe |
| ☐ | Opções de múltipla escolha da triagem em `<fieldset>` com `<legend>` (a pergunta) e `<input type="radio">` ou `checkbox` nativos | 1.3.1 | manual |
| ☐ | Use elementos nativos (`<button>`, `<a>`, `<input>`). ARIA só quando não existir elemento nativo | 4.1.2 | axe |
| ☐ | **A cada etapa da triagem**, o foco vai para o `<h1>` da etapa (`tabIndex={-1}` + `.focus()`), para o leitor de tela anunciar a mudança | 2.4.3, 4.1.3 | manual |
| ☐ | Mensagens que aparecem sem o usuário mover o foco (carregando, "provas salvas", erro) estão em região `role="status"` ou `role="alert"` (ver seção 5) | 4.1.3 | manual |
| ☐ | Listas são `<ul>`/`<ol>`. A linha do tempo das provas é `<ol>` com `<time datetime>` | 1.3.1 | manual |
| ☐ | Imagens informativas têm `alt`. Decorativas têm `alt=""` | 1.1.1 | axe |
| ☐ | Texto em imagem: nenhum. As provas (prints) **não** são exibidas de volta na tela de revisão sem descrição em texto | 1.4.5 | manual |
| ☐ | Link que abre fora do app (`tel:`, SaferNet, DEAM) diz isso no texto do link | 2.4.4 | manual |

### Teclado e foco (RF46)

| ☐ | O que verificar | WCAG | Ferramenta |
| --- | --- | --- | --- |
| ☐ | Tudo se faz só com teclado (Tab, Shift+Tab, Enter, Espaço, setas). Nada depende de hover | 2.1.1 | manual |
| ☐ | Nenhuma armadilha de foco: dá para sair de qualquer janela ou componente com o teclado | 2.1.2 | manual |
| ☐ | **Primeiro Tab = botão "Sair agora"**. O segundo é o link "Pular para o conteúdo" | 2.4.1 | manual |
| ☐ | Ordem de foco igual à ordem visual e à ordem de leitura | 2.4.3, 1.3.2 | manual |
| ☐ | **Foco visível** em tudo que recebe foco (nunca `outline: none` sem substituto). Use contorno de 2 px, contraste ≥ 3:1 com o fundo | 2.4.7, 1.4.11 | manual |
| ☐ | **Foco não escondido:** o item focado nunca fica totalmente atrás do botão fixo "Sair agora", da caixa de mensagem fixa no rodapé do chat ou do botão do VLibras. Use `scroll-padding-top/bottom` | 2.4.11 | manual |
| ☐ | **Alvos ≥ 24×24 px** (botões, links soltos, ícones, caixas de marcar). Recomendo 44×44 px para o celular, mas o AA exige só 24 | 2.5.8 | axe (`target-size`) |
| ☐ | **Nada exige arrastar.** Anexar prova: botão "Escolher arquivo", além de arrastar. Reordenar linha do tempo (se existir): botões subir/descer | 2.5.7 | manual |
| ☐ | Janela de consentimento (voz, VLibras): foco entra nela, Esc fecha, foco volta ao botão que abriu | 2.4.3 | manual |
| ☐ | Atalho de tecla única: nenhum. O atalho Esc duas vezes é de tecla de controle (ver "Pontos de atenção") | 2.1.4 | manual |

### Contraste, texto e layout (RF47)

| ☐ | O que verificar | WCAG | Ferramenta |
| --- | --- | --- | --- |
| ☐ | **Texto: contraste ≥ 4,5:1** (texto grande, a partir de 24 px, ou 19 px em negrito: ≥ 3:1) | 1.4.3 | axe (`color-contrast`) |
| ☐ | Bordas de campos, ícones e botões: contraste ≥ 3:1 com o fundo | 1.4.11 | manual |
| ☐ | Informação nunca só por cor (erro, gravidade, "obrigatório" têm texto ou ícone com nome) | 1.4.1 | manual |
| ☐ | **Texto a 200%:** zoom do navegador em 200% (e fonte do Android em "maior"), sem perder texto nem botão | 1.4.4 | manual (axe só confere que o zoom não está bloqueado) |
| ☐ | **Reflow:** a **320 px de largura** não há rolagem horizontal. (O `TECNOLOGIAS.md` diz 360 px: o critério oficial é 320 px, então teste os dois) | 1.4.10 | manual |
| ☐ | Tamanhos em `rem`, nunca `px` fixo para fonte. Sem `user-scalable=no` | 1.4.4 | axe (`meta-viewport`) |
| ☐ | Espaçamento de texto: com linha 1,5×, parágrafo 2×, letra 0,12×, palavra 0,16×, nada some nem sobrepõe | 1.4.12 | manual |
| ☐ | Orientação: funciona em pé e deitado | 1.3.4 | manual |
| ☐ | Movimento: animações respeitam `prefers-reduced-motion`. Nada pisca nem se move por mais de 5 s sem botão de pausar | 2.2.2, 2.3.1 | manual |
| ☐ | Conteúdo que só aparece em foco ou hover (dicas) pode ser fechado com Esc e não some ao mover o mouse | 1.4.13 | manual |

### Formulários, erros e ajuda

| ☐ | O que verificar | WCAG | Ferramenta |
| --- | --- | --- | --- |
| ☐ | **Sem CAPTCHA e sem login** na demo. Se um dia houver, o AA permite teste de reconhecer objetos, mas exige alternativa | 3.3.8 | manual |
| ☐ | **PIN opcional** (previsto no `TECNOLOGIAS.md`): lembrar uma senha é um teste cognitivo. Permitir colar e usar gerenciador de senhas (`autocomplete="current-password"`, sem bloquear colar) | 3.3.8 | manual |
| ☐ | Erro dito em texto: o que deu errado e como corrigir, ligado ao campo com `aria-describedby`; foco vai ao primeiro erro | 3.3.1, 3.3.3 | manual |
| ☐ | **Não pedir de novo** o que a usuária já informou na mesma sessão (nome, datas, plataforma). Pré-preencher ou oferecer escolher | 3.3.7 | manual |
| ☐ | Tela de aprovação do envio à delegacia mostra tudo antes de enviar e permite revisar e desfazer. Isso já cobre o critério de envios com efeito jurídico | 3.3.4 | manual |
| ☐ | **Ajuda no mesmo lugar em todas as telas:** o botão de ajuda imediata e o "Sair agora" ficam sempre na mesma posição e na mesma ordem | 3.2.6 | manual |
| ☐ | Campos de dados pessoais com `autocomplete` correto quando houver (nome, e-mail, telefone) | 1.3.5 | axe (`autocomplete-valid`) |
| ☐ | Nenhum limite de tempo. Se houver (sessão), avisar e permitir estender | 2.2.1 | manual |

### Libras, voz e vídeo

| ☐ | O que verificar | WCAG / Req. | Ferramenta |
| --- | --- | --- | --- |
| ☐ | **Voz nunca é o único caminho.** Todo recurso de voz tem o equivalente em texto na mesma tela (ver `voz.md`) | RF44 | manual |
| ☐ | Botão do microfone tem nome ("Falar em vez de escrever") e estado (`aria-pressed`). Quando liga e desliga, uma região `role="status"` diz "Ouvindo" e "Parei de ouvir" | 4.1.2, 4.1.3 | manual |
| ☐ | **Se um leitor de tela está ativo, o app não fala sozinho em voz alta** (duas vozes ao mesmo tempo). "Ouvir resposta" é um botão, nunca automático | 1.4.2 | manual |
| ☐ | Vídeos gravados (RF48): legenda sincronizada e transcrição em texto | 1.2.2 | manual |
| ☐ | VLibras só nas telas sem dados do caso (ver `vlibras.md`). Botão alcançável por teclado e com nome. O widget é de terceiro: **o que está dentro dele não é nossa conformidade**, então ao rodar o axe, exclua-o (seção 2) | RF43 | manual |

## 2. Como rodar axe e Lighthouse

O app é de uma rota só, com telas trocadas por estado. Então **cada tela precisa ser aberta de verdade (clicando) antes de testar**: um teste na URL inicial só vê a primeira tela.

### axe-core com Playwright (automático, repetível)

Versões conferidas hoje: `axe-core` 4.14.1 e `@axe-core/playwright` 4.14.1.

```bash
npm i -D @playwright/test @axe-core/playwright
npx playwright install chromium
```

```ts
// tests/a11y/telas.spec.ts   (escrito a partir do README do pacote; não executado, o app ainda não existe)
import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function checar(page: Page, nome: string) {
  const resultado = await new AxeBuilder({ page })
    .withTags(TAGS)
    .exclude("#vlibras-access-wrapper") // widget VLibras (terceiro)
    .analyze();
  expect(resultado.violations, `${nome}: ${JSON.stringify(resultado.violations.map(v => v.id))}`).toEqual([]);
}

test("ajuda imediata", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /preciso de ajuda/i }).click(); // ajustar ao botão real
  await checar(page, "ajuda imediata");
});

test("tela a 320 px sem rolagem horizontal", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  const larguraExtra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(larguraExtra).toBeLessThanOrEqual(0);
});
```

- Um `test` por tela e por estado importante (triagem, chat com resposta, provas, relatório, aprovação, tela de erro).
- Rodar também em celular: `use: { ...devices["Pixel 7"] }` na configuração do Playwright.
- `#vlibras-access-wrapper` é o id do container do widget, lido no código do loader v7.12.3.
- Violação = falha do teste. "Incomplete" (o axe não soube decidir) deve ser olhada à mão.

### Lighthouse

O Lighthouse 13.7.0 pede Node ≥ 22.19.

```bash
npx lighthouse http://localhost:3000 --only-categories=accessibility \
  --output=html --output-path=./lighthouse-a11y.html --chrome-flags="--headless"
```

Ou, sem instalar: Chrome → DevTools (F12) → aba **Lighthouse** → marque só **Accessibility**. Para uma tela dentro do fluxo, use o modo **Snapshot** do DevTools (analisa a tela como ela está).

**Cuidado:** nota 100 no Lighthouse **não** significa acessível. A auditoria de acessibilidade dele é um subconjunto das regras do axe. Use como atalho para uma olhada rápida, não como prova.

### Verificações manuais rápidas (2 minutos por tela)

1. **Só teclado:** largue o mouse e percorra a tela com Tab. Dá para fazer tudo? Dá para ver onde está o foco?
2. **Zoom 200%** (Ctrl +) e **320 px** (DevTools → modo celular → largura 320).
3. **Fonte grande do Android:** Configurações → Tela → Tamanho da fonte, no máximo.
4. **Contraste real:** DevTools → inspecionar → seletor de cor mostra a razão de contraste.
5. **Cores forçadas** (alto contraste do Windows): ícones e bordas continuam visíveis?

## 3. Em cada tela da demo: o que não pode faltar

Telas conforme `README.md` e `TECNOLOGIAS.md`.

| Tela | Verificar além da tabela da seção 1 |
| --- | --- |
| **Em todas** | "Sair agora" e ajuda imediata no mesmo lugar (3.2.6); primeiro Tab = "Sair agora"; foco no `<h1>` ao trocar de tela |
| Ajuda imediata (190, 180, 188, SaferNet, DEAM) | Links `tel:` com nome falado completo; 190 primeiro; funciona offline e com leitor de tela |
| Triagem (árvore de perguntas) | `fieldset` + `legend`; uma pergunta por tela; "Voltar" disponível; sem limite de tempo |
| Seus direitos / cartilha | Títulos em ordem; fonte de cada lei como link com nome; funciona offline |
| Chat | Seção 5 |
| Provas | Botão de anexar (não só arrastar); hash e OCR com progresso em `role="status"`; hash exibido em grupos de caracteres e com botão "Copiar" |
| Relatório (página HTML acessível) | Cabeçalhos de tabela (`<th scope>`); `<ol>` da linha do tempo; **é a versão que a Joana lê**, então o PDF não conta (pdf-lib não gera PDF com tags) |
| Aprovação do envio | Uma caixa de marcar por prova com nome; "Aprovar envio" é botão; protocolo devolvido anunciado em `role="status"` e com botão "Copiar" |
| Consentimento de voz | Texto de `voz.md`; foco entra e volta; dois botões de peso igual |

## 4. Roteiro de teste com leitor de tela

**Caso da Joana.** O repositório só diz que a Joana é a usuária que lê o relatório com leitor de tela. **O texto do caso dela (que violência, que plataforma, que datas) não está nos documentos que li**, então o roteiro segue o fluxo da demo. Preencha os campos `[...]` com o caso oficial e use sempre **dados fictícios**.

**Como testar:** faça o caminho **sem olhar a tela** (feche os olhos ou apague o monitor / deixe a tela do celular preta). Anote o que o leitor falou. Quem testa de verdade com Libras ou leitor de tela no dia a dia vale mais que qualquer roteiro: se possível, convide uma pessoa cega para repetir o caminho.

### 4.1 Computador: NVDA

- **Instalar:** NVDA é gratuito (nvaccess.org), só Windows. Teste em **Chrome** e, se der, também em **Firefox**.
- **Tecla NVDA:** `Insert` (ou `CapsLock`, se o NVDA estiver configurado assim).
- **Ver o que o NVDA fala:** menu do NVDA → Ferramentas → **Visualizador de fala** (Speech Viewer), para anotar e provar o que foi dito.

Comandos (do guia do usuário do NVDA):

| Ação | Tecla |
| --- | --- |
| Próximo título / marco / campo / link / lista | `H` / `D` / `F` / `K` / `L` (com `Shift` volta) |
| Título de nível 1, 2… | `1`, `2`… |
| Lista de elementos (títulos, links, marcos) | `NVDA+F7` |
| Ler tudo a partir daqui | `NVDA+↓` |
| Parar a fala / pausar | `Ctrl` / `Shift` |
| Alternar modo navegação e modo foco | `NVDA+Espaço` |
| Sair do modo foco | `Esc` |

### 4.2 Celular: TalkBack (Android)

- **Ligar:** Configurações → Acessibilidade → TalkBack.
- **Testar** no Chrome **e** no app instalado (PWA), pois a demo é PWA.
- Gestos (da Ajuda do Android):

| Ação | Gesto |
| --- | --- |
| Próximo / anterior item | deslizar um dedo para a direita / esquerda |
| Ativar | tocar duas vezes |
| Rolar a tela | deslizar com dois dedos para cima/baixo |
| Mudar o tipo de navegação (títulos, links…) | deslizar para cima e depois para baixo (um dedo) |
| Menu do TalkBack | deslizar para baixo e depois para a direita |

(Os gestos variam conforme a versão do TalkBack; confira no aparelho que será usado.)

### 4.3 Passo a passo (vale para NVDA e TalkBack)

Marque ✅ / ❌ e anote o que o leitor falou. **Falha** = a Joana não conseguiria seguir sem ajuda.

| # | Passo | Esperado | ☐ |
| --- | --- | --- | --- |
| 1 | Abrir o app | O leitor diz o título da tela e o `<h1>`. Não lê uma "parede" de texto | ☐ |
| 2 | Primeiro `Tab` | Foco no **"Sair agora"**, com nome claro | ☐ |
| 3 | Listar títulos (`NVDA+F7` / reading control "Títulos") | Títulos fazem sentido sozinhos e estão em ordem | ☐ |
| 4 | **Ajuda imediata**: abrir e percorrer | 190, 180, 188 lidos com nome completo ("Ligar 190, Polícia Militar"). Nunca disca sozinho | ☐ |
| 5 | **Triagem**: responder a primeira pergunta `[...]` | O leitor lê a **pergunta** (legend) e depois cada opção com "botão de opção, 1 de N". Ao avançar, anuncia o novo título | ☐ |
| 6 | Triagem: voltar uma etapa | Dá para voltar; foco vai ao título | ☐ |
| 7 | **Chat**: escrever e enviar uma mensagem sem gatilho `[ex.: "alguém tem meu vídeo íntimo"]` | Foco continua na caixa de texto. Resposta do Escudo é **lida uma vez**, com "Escudo:" na frente. Não relê a mensagem dela em dobro | ☐ |
| 8 | Chat: enviar mensagem com **gatilho de risco** `[ex.: ameaça]` | Aviso curto é lido **imediatamente**. Leva à ajuda imediata sem prender o foco | ☐ |
| 9 | Chat: aguardar resposta lenta | Um único "Escudo está preparando a resposta". Sem repetir a cada segundo | ☐ |
| 10 | Chat: desligar a rede e enviar | Mensagem de erro lida e a árvore de perguntas continua | ☐ |
| 11 | **Voz**: abrir o consentimento | Foco entra na janela; lê o texto inteiro; Esc fecha e o foco volta | ☐ |
| 12 | Voz: ligar e desligar o microfone | Anuncia "Ouvindo" e "Parei de ouvir". O app **não** fala em voz alta sozinho por cima do leitor | ☐ |
| 13 | **Provas**: anexar um arquivo `[print fictício]` | Botão de anexar encontrado e usado sem arrastar. Ao terminar o hash e o OCR, o leitor avisa. O hash não é lido caractere a caractere sem fim | ☐ |
| 14 | **Linha do tempo** | É uma lista; cada item tem data e descrição; contagem de itens anunciada | ☐ |
| 15 | **Relatório (HTML)**: ler do início ao fim | Títulos, tabelas e listas navegáveis. As provas aparecem **sem imagem íntima**; só nome, data e hash | ☐ |
| 16 | **Aprovação**: marcar cada prova e tocar em "Aprovar envio" | Cada caixa lida com o nome da prova; protocolo anunciado após o envio | ☐ |
| 17 | **Sair agora**: botão e também `Esc` duas vezes | Sai para o site neutro. "Voltar" do navegador não reabre o app (critério do `TECNOLOGIAS.md`) | ☐ |
| 18 | **Modo avião**: repetir os passos 1 a 6 | Telas críticas funcionam offline com o leitor | ☐ |
| 19 | **Zoom 200% / fonte grande** com o leitor ligado | Nada some; foco continua visível | ☐ |
| 20 | **Libras (VLibras)**, só nas telas públicas | Botão achado e acionado por teclado e por leitor; abrir e fechar sem prender o foco | ☐ |

### 4.4 Tabela de resultados (preencher)

| Data | Quem testou | Leitor + navegador + aparelho | Passos com falha | Observações |
| --- | --- | --- | --- | --- |
| | | NVDA + Chrome + Windows | | |
| | | TalkBack + Chrome + Android | | |
| | | TalkBack + PWA instalado | | |

**Pronto para a demo quando:** axe sem violações nas telas da demo; passos 1 a 18 sem ❌ em NVDA e em TalkBack; passos 19 e 20 verificados; pendências restantes escritas no relatório da demo, não escondidas.

## 5. Como o chat deve ser anunciado pelo leitor de tela

### O que a especificação garante (conferido no MDN)

| Marcação | Comportamento |
| --- | --- |
| `role="log"` | Equivale a `aria-live="polite"` e `aria-atomic="false"`: anuncia **só o que foi adicionado**, quando o usuário está parado |
| `role="status"` | `aria-live="polite"` + `aria-atomic="true"`: lê a região **inteira** a cada mudança |
| `role="alert"` | `aria-live="assertive"` + `aria-atomic="true"`: **interrompe** o que estiver sendo lido. Usar só quando precisa de atenção imediata. Vale para conteúdo que aparece **depois** de a página carregar, não no carregamento |
| `aria-live="polite"` | Avisa sem interromper |
| `aria-busy="true"` | Segura os anúncios enquanto a região ainda está sendo atualizada |
| Mesmo texto de novo | Se o texto é igual ao anterior, **não conta como mudança** e não é anunciado; limpe a região antes de repetir |

### Recomendação de projeto

```html
<!-- A região existe desde o carregamento e nunca é desmontada -->
<section aria-labelledby="chat-titulo">
  <h2 id="chat-titulo">Conversa</h2>

  <div role="log" aria-label="Mensagens da conversa">
    <!-- cada mensagem nova é ADICIONADA aqui; nada é reescrito -->
    <article>
      <h3 class="sr-only">Escudo</h3>   <!-- ou: <span class="sr-only">Escudo disse:</span> -->
      <p>Sinto muito que isso esteja acontecendo. Você não está sozinha.</p>
    </article>
  </div>

  <div role="status" class="sr-only"><!-- "Escudo está preparando a resposta" --></div>

  <form>
    <label for="msg">Escreva sua mensagem</label>
    <textarea id="msg"></textarea>
    <button type="submit">Enviar</button>
  </form>
</section>
```

Regras:

1. **A região do chat existe desde o carregamento** (`role="log"` no HTML inicial) e nunca é desmontada nem recriada. Se a região aparecer junto com a primeira mensagem, o leitor pode não anunciá-la. O MDN recomenda a região vazia e depois atualizada.
2. **Cada mensagem nova é adicionada**, nunca o texto antigo reescrito. Reescrever a lista inteira faz o leitor ler tudo de novo.
3. **Diga quem falou.** Texto escondido só para leitor de tela (`sr-only`) com "Escudo:" na frente da resposta. A mensagem da própria usuária fica sem prefixo, ou "Você:".
4. **Mensagem completa de uma vez.** O n8n devolve o JSON pronto (`resposta`, `tipos`…), então não há texto chegando palavra por palavra. Se um dia houver *streaming*, marque `aria-busy="true"` até terminar, para não picotar a leitura.
5. **"Carregando" com `role="status"`:** uma frase só, "Escudo está preparando a resposta", que **some** quando a resposta chega. Nada de pontinhos animados lidos em loop.
6. **Gatilho de risco (RN04): `role="alert"` com uma frase curta**, inserida depois do carregamento, e **levar à tela de ajuda com o foco no `<h1>` dela**. Evite os dois ao mesmo tempo com texto longo: o leitor falaria duas vezes. **Isso não foi testado com leitor real**; o passo 8 do roteiro valida.
7. **Erro de envio ou de rede:** `role="alert"` curto ("Não consegui enviar. Sua mensagem continua aqui. Tente de novo.") e a mensagem **não some** da caixa.
8. **Não roubar o foco.** Depois de enviar, o foco fica na caixa de texto. Limpar a caixa não pode anunciar nada.
9. **Enter:** diga no texto da tela o que o Enter faz (enviar ou pular linha). Recomendo botão "Enviar" sempre visível, para não depender do atalho.
10. **Rodapé fixo:** a caixa de mensagem fixa embaixo não pode cobrir o item focado nem a última mensagem (2.4.11): `scroll-padding-bottom` ≥ altura da caixa.
11. **Respostas curtas e em parágrafos.** Polite lê a mensagem inteira; um bloco longo de texto, sem pausa, cansa. Listas e links em HTML de verdade.
12. **Sem horário falado em cada mensagem.** Se mostrar hora, `<time>` com `aria-hidden="true"`, ou no fim.

### O que ainda é dúvida (testar)

- **Eco da própria mensagem:** dentro de um `role="log"`, o leitor tende a ler também a mensagem que a usuária acabou de enviar. É redundante, mas inofensivo. **Não há atributo confiável para excluir um item** de uma região viva, então a alternativa seria uma região escondida separada só para as respostas do Escudo. Comece pela solução simples e confira nos passos 7 de NVDA e TalkBack; só complique se o eco atrapalhar.
- **Diferença NVDA × TalkBack:** regiões vivas se comportam de modo diferente entre eles e entre navegadores. O que vale é o resultado do roteiro, não a teoria.

## Pontos de atenção do Escudo (conflitos entre segurança e acessibilidade)

1. **Esc duas vezes × NVDA.** O NVDA usa `Esc` para **sair do modo foco** (conferido no guia dele). Uma usuária de NVDA pode apertar `Esc` duas vezes sem querer e ser jogada para fora do app. Mitigações a decidir: só contar os dois `Esc` dentro de ~1 segundo e **fora de campos de texto**; avisar o atalho em texto ("Esc duas vezes sai do app"); e **sempre** manter o botão fixo como caminho principal. O passo 17 do roteiro testa isso.
2. **Título da aba neutro × 2.4.2.** O modo discreto (RF51) deixa o título "Notas" em todas as telas, mas o WCAG pede título que descreva a página (2.4.2). Isso é uma **exceção consciente por segurança da usuária**. Registre no relatório de conformidade como "não conforme por decisão de proteção", e compense com o `<h1>` correto em cada tela.
3. **Rota única × botão Voltar.** A troca de tela por estado (sem mudar a URL) ajuda no sigilo, mas quem usa leitor de tela ou teclado espera que "Voltar" funcione. Dê sempre um botão "Voltar" dentro do app.
4. **Botões fixos × foco não encoberto.** "Sair agora", caixa do chat e botão do VLibras ficam fixos na tela e podem tapar o item focado. Item 2.4.11 da seção 1.

## Fontes

- WCAG 2.2, W3C: [w3.org/TR/WCAG22](https://www.w3.org/TR/WCAG22/) (critérios 1.4.3, 1.4.4, 1.4.10, 1.4.11, 1.4.12, 2.4.11, 2.5.7, 2.5.8, 3.2.6, 3.3.7, 3.3.8, 4.1.3, lidos no texto oficial).
- axe-core 4.14.1: regras e marcas lidas no código publicado. `@axe-core/playwright`: [README](https://github.com/dequelabs/axe-core-npm/tree/develop/packages/playwright).
- Lighthouse: [README e opções da CLI](https://github.com/GoogleChrome/lighthouse).
- MDN, ARIA: [`log`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/log_role), [`status`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role), [`alert`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/alert_role), [`aria-live`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-live).
- [Guia do usuário do NVDA](https://download.nvaccess.org/documentation/userGuide.html); [Gestos do TalkBack, Ajuda do Android](https://support.google.com/accessibility/android/answer/6151827).
- Documentos do projeto: `README.md`, `TECNOLOGIAS.md`, `docs/pesquisa/vlibras.md`, `docs/pesquisa/voz.md`.
