# Pesquisa: VLibras no Escudo

**Issue:** #9 · **Cobre:** RF43, RF14, exceção na RNF04 · **Data dos testes:** 2026-12-05

## Resumo e recomendação

O VLibras dá para integrar com **uma tag `<script>` no layout raiz**, sem biblioteca extra. Mas ele tem três limites que mudam como o Escudo deve usá-lo:

1. **Não funciona offline.** Nada do widget é guardado no aparelho.
2. **Ele envia dados para fora**, inclusive para um serviço de analytics nos EUA (PostHog). Isso **precisa entrar como exceção na RNF04**.
3. **Durante os testes, o servidor de tradução estava fora do ar para quase tudo**, então não deu para avaliar a qualidade da tradução dos 5 termos.

**Recomendação:** usar o VLibras **somente em telas sem dados do caso** (cartilha, direitos, leis, números de emergência, páginas públicas). **Não carregar** na conversa, nas provas nem no relatório. Para essas telas, o RF14 precisa de outro caminho (ver "Decisões para a equipe").

> Como foi feito: li o código real que o widget serve hoje (loader v7.12.3 e o bundle principal) e chamei a API de tradução diretamente. **Não** rodei o widget num navegador nem testei num celular com o PWA instalado. O que é leitura de código, inferência ou não testado está marcado.

## 1. Como integrar no Next.js

O loader oficial (`https://vlibras.gov.br/app/vlibras-plugin.js`, 2,4 KB) já faz tudo sozinho:

- Cria o botão flutuante dentro de um Shadow DOM e o anexa ao `<body>`. **Não precisa mais do markup antigo** (`<div vw>`, `vw-access-button`).
- Inicializa sozinho ao carregar. Chamar `new window.VLibras.Widget(...)` é opcional (serve para mudar posição ou avatar).
- **Só baixa o app pesado (avatar 3D) quando a usuária clica no botão.** Antes disso, só o botão é carregado.

```tsx
// app/layout.tsx  (código escrito a partir da leitura do loader; não executado)
import Script from "next/script";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        {children}
        <Script
          src="https://vlibras.gov.br/app/vlibras-plugin.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
```

Para carregar só em certas telas, mover o `<Script>` para o layout das rotas públicas (ex.: `app/(publico)/layout.tsx`).

Pontos de atenção:

- **O script redireciona para o jsDelivr.** `vlibras.gov.br/app/...` responde 302 para `cdn.jsdelivr.net/gh/spbgovbr-vlibras/vlibras-portal@v7.12.3/...`. Quem controla a versão é o VLibras, não nós: ela pode mudar sem aviso.
- **CSP:** se usarmos Content-Security-Policy, é preciso liberar `vlibras.gov.br`, `*.vlibras.gov.br` e `cdn.jsdelivr.net` (script, frame, connect, img). O player roda em `<iframe>` com `sandbox="allow-scripts allow-same-origin allow-pointer-lock"`, vindo de `vlibras.gov.br/app/unity/index.html`.
- **Bibliotecas de terceiros** (`react-vlibras`, `vlibras-nextjs`, `vlibras-player-webjs`): existem, mas não vale a pena para o MVP. O README de uma delas diz que a integração só funcionou em produção. O loader direto é mais simples e é o que o governo mantém.
- **PWA instalada: não testado.** Pelo código, nada impede (é só script + iframe), mas só um teste num celular com o app instalado confirma. Fica como pendência.
- Dois efeitos colaterais no navegador: o widget grava 4 chaves no `localStorage` da **nossa origem** (`@vlibras-consent`, `@vlibras-theme`, `@vlibras-widget`, `@vlibras/player`) e, se estava aberto, **reabre sozinho na próxima visita**. O "apagar tudo" do Escudo deve limpar essas chaves.

## 2. Funciona offline?

**Não.** (Leitura de código: o bundle não tem service worker, Cache API nem IndexedDB.)

- O loader e o app vêm da rede a cada carga (só o cache HTTP normal do navegador ajuda).
- Cada tradução é um `POST` para o servidor, e os sinais do avatar são baixados do dicionário em `dicionario2.vlibras.gov.br`.
- Os pedidos têm timeout de 10 s e o player tenta recarregar até 5 vezes antes de marcar como quebrado. Sem internet, o botão pode nem aparecer (se o script não estiver em cache) ou o avatar nunca carrega.

**O que fazer:** esconder a opção de Libras quando `navigator.onLine` for falso e garantir que todo conteúdo importante tenha **texto e voz como alternativa**. O VLibras nunca pode ser o único jeito de ler uma orientação de segurança.

## 3. Teste dos 5 termos jurídicos

Chamei `POST https://traducao2.vlibras.gov.br/translate` (a mesma chamada que o widget faz), repetindo 3 vezes com intervalo. Também conferi se cada palavra existe no dicionário de sinais (22.498 entradas, `static/TREES/2018.3.1.json`).

| Termo | Resposta da API | Sinal no dicionário |
| --- | --- | --- |
| boletim de ocorrência | `BOLETIM OCORRÊNCIA` (200) | BOLETIM e OCORRÊNCIA existem |
| medida protetiva | **erro 500** | MEDIDA e PROTETIVA existem |
| sextorsão | **erro 500** | **SEXTORSÃO não existe** (nem EXTORSÃO) |
| Defensoria Pública | **erro 500** | DEFENSORIA e PÚBLICA existem |
| notificação | `NOTIFICAÇÃO` (200) | NOTIFICAÇÃO existe |

**O que dá para concluir:**

- O servidor respondeu `{"error":"Translation Core Unavailable"}` (500) para **qualquer texto inédito**, até "Eu preciso de ajuda" e "zebra". Isso foi igual nas 3 rodadas. Os dois termos que deram 200 parecem vir de **cache**: "ameaça" passou, mas "ameaça xyzqk" falhou; "boletim de ocorrência" passou, mas "boletim de ocorrência registrado" falhou. (Inferência a partir do padrão; não confirmada pelo VLibras.)
- Ou seja, **a qualidade da tradução de "medida protetiva", "sextorsão" e "Defensoria Pública" não foi avaliada**, porque o núcleo de tradução estava indisponível. Precisa repetir em outro horário.
- **"Sextorsão" não tem sinal.** Provavelmente será soletrada letra a letra (comportamento padrão do VLibras para palavras ausentes; não vi isso acontecer na tela). Para uma usuária surda, soletrar uma palavra que ela talvez nunca tenha visto não explica nada.
- **Existir no dicionário não quer dizer que o sinal esteja certo no sentido jurídico.** Por exemplo, NOTIFICAÇÃO pode ter sinal pensado em "notificação do celular". Só uma pessoa surda ou intérprete de Libras confirma. É o teste mais importante que falta.
- A saída é **glosa** (palavras em maiúsculas, sem "de", "a", "o"). Isso é o formato normal para Libras, não é erro.

## 4. Que dados o VLibras envia? (exceção na RNF04)

Verificado no código do widget v7.12.3:

| Destino | O que recebe | Quando |
| --- | --- | --- |
| `vlibras.gov.br`, `cdn.jsdelivr.net` | Dados normais de qualquer requisição: IP, navegador, página de origem | Ao carregar o script e, depois, o app |
| `traducao2.vlibras.gov.br/translate` | **O texto a traduzir** (`{"text": "..."}`) | Quando a usuária clica num trecho da página, seleciona um texto ou digita na aba de tradução |
| `dicionario2.vlibras.gov.br`, `repositorio.vlibras.gov.br` | Pedidos dos sinais do avatar | Ao traduzir. **Inferência:** os sinais pedidos revelam quais palavras foram traduzidas |
| `traducao2.vlibras.gov.br/review` | Feedback enviado pela usuária (campos não inspecionados) | Só se ela enviar feedback |
| `us.i.posthog.com` (EUA) | Ver abaixo | Ver abaixo |

**PostHog (analytics), o ponto mais sensível:**

- Carregado de `cdn.jsdelivr.net/npm/posthog-js` sempre que o domínio **não** é `localhost`, `*.local`, `192.168.*` ou `10.*`.
- O evento `widget_initialized` é enviado em **7% das cargas, sem pedir consentimento**, e leva `host` e `origin + pathname` (ou seja, **o endereço da página**, sem a query string). Quem checa consentimento são os outros eventos (troca de avatar, velocidade, emoção, legendas, expandir).
- O consentimento é um aviso dentro do widget ("Podemos coletar dados anônimos de uso…"), guardado em `@vlibras-consent`.
- Configuração: sem autocapture, sem pageview, sem gravação de sessão, persistência só em memória. Texto traduzido **não** aparece nos eventos que li.
- Não verifiquei o que o PostHog faz com o IP no servidor.

**Risco principal para o Escudo:** não achei nenhum atributo para o widget ignorar um trecho da página. Numa tela com mensagens do caso, um clique da usuária pode mandar aquele texto para o servidor do governo. Por isso a recomendação de **não carregar o VLibras em telas com dados do caso**, e de **não colocar dados do caso na URL** (o caminho da página vai para o PostHog).

**Texto sugerido para a exceção na RNF04:**
"O widget VLibras (Governo Federal, código aberto) pode ser carregado nas páginas públicas e educativas. Ao ser usado, ele envia o texto selecionado da página aos servidores do VLibras (`*.vlibras.gov.br`), carrega scripts do jsDelivr e envia métricas de uso ao PostHog (EUA). Ele não é carregado nas telas que exibem dados do caso."

## 5. Alternativa: hospedar o widget nós mesmos

O código é aberto, licença **LGPL-3.0** (`spbgovbr-vlibras/vlibras-portal`), com atividade recente. O widget aceita `VLibrasWidget.path` apontando para outro domínio.

- **Ganha:** some a dependência do jsDelivr e a versão fica travada.
- **Não resolve:** a tradução e o dicionário continuam em `*.vlibras.gov.br`, e o PostHog continua no código, a menos que se modifique o bundle (a LGPL exige publicar a modificação da biblioteca). Dá trabalho demais para um MVP de hackathon.

Meio-termo a **testar**: bloquear `us.i.posthog.com` pela CSP (`connect-src`). Pelo código, a falha do PostHog é capturada (`catch`) e o widget continua. É hipótese, não foi testada.

## Decisões para a equipe

1. **Escopo do VLibras (recomendado):** só páginas públicas e cartilha. Aceita a exceção na RNF04 como no texto acima?
2. **RF14 nas telas do caso:** o VLibras não serve ali. Opções: (a) vídeos curtos em Libras gravados por intérprete para as orientações fixas (árvore de decisão, números de emergência), que também funcionam offline; (b) só texto simples + voz. Preciso do texto do RF14 para saber qual cobre o requisito.
3. **Validação com pessoa surda ou intérprete de Libras** dos termos: medida protetiva, sextorsão, Defensoria Pública, notificação, boletim de ocorrência.

## Pendências (não foram feitas nesta pesquisa)

- [ ] Repetir o teste de tradução em outro horário (o serviço estava fora do ar para texto inédito).
- [ ] Ver o avatar executando os 5 termos num navegador, para ver soletração e clareza dos sinais.
- [ ] Testar o widget no PWA instalado (Android e iOS).
- [ ] Testar o bloqueio do PostHog por CSP.
- [ ] Inspecionar o corpo do `/review` e o que o PostHog faz com o IP.

## Fontes

- Loader oficial: `https://vlibras.gov.br/app/vlibras-plugin.js` (v7.12.3, lido em 2026-12-05) e bundle `vlibras-initial-*.js`.
- Repositórios: [vlibras-portal](https://github.com/spbgovbr-vlibras/vlibras-portal) e [vlibras-web-browsers](https://github.com/spbgovbr-vlibras/vlibras-web-browsers) (LGPL-3.0).
- [Manual do VLibras Widget](https://www.vlibras.gov.br/doc/widget/search.html): encontrado na busca, **não li o conteúdo**.
- Bibliotecas comunitárias avaliadas: [react-vlibras](https://github.com/djpfs/react-vlibras), `vlibras-nextjs`, `vlibras-player-webjs`.
