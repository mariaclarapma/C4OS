# Pesquisa: conversa por voz no Escudo

**Cobre:** RF44 · **Data:** 2026-12-05

## Resumo e recomendação

Voz tem duas metades com riscos diferentes:

- **Voz → texto (a usuária fala):** o Chrome do Android **só reconhece fala enviando o áudio a um servidor**. O modo "no aparelho" existe, mas **não no Chrome Android**. Esse é o risco que importa para o Escudo.
- **Texto → voz (o Escudo fala):** roda no sistema do celular e é de baixo risco, desde que usemos só vozes locais e a usuária controle o volume.

**Recomendação para a demo:**

1. **Entrada por voz: Whisper no aparelho** (modelo multilíngue, quantizado, em Web Worker), com a transcrição **editável antes de enviar**. O áudio nunca sai do celular.
2. **Plano B, só se o Whisper for lento demais no celular da demo:** o reconhecimento do Chrome, com **consentimento explícito** (texto B abaixo) e **só com frases de teste, nunca caso real**.
3. **Saída por voz: `speechSynthesis` apenas com voz `localService === true`.** Sem voz local em português, a opção de ouvir some e fica o texto.
4. **Regra para decidir 1 ou 2 antes da demo:** medir no celular da demo (seção 3). Se uma frase de 10 s levar **mais de 10 s** para transcrever, ou o modelo não carregar, vale o plano B.

> **O que não foi feito:** nenhum teste foi rodado em celular. Tudo abaixo vem de documentação, dados de compatibilidade e do artigo do Whisper. Para fechar as lacunas, criei `docs/pesquisa/voz-teste-aparelho.html`: abra no Chrome do celular da demo e cole o resultado na seção "Resultados no aparelho" no fim deste arquivo.

## 1. Web Speech API (`SpeechRecognition`) no Chrome Android

**Onde roda:** no Chrome Android, o reconhecimento é feito por um serviço na nuvem. A documentação do MDN diz que, em alguns navegadores, o reconhecimento usa um serviço baseado em servidor por padrão e **o áudio é enviado a um serviço web**, e que por isso não funciona offline.

**Não dá para exigir que rode no aparelho no Android.** Os dados de compatibilidade do MDN (`@mdn/browser-compat-data`, lidos hoje) mostram:

| Recurso | Chrome desktop | Chrome Android |
| --- | --- | --- |
| `SpeechRecognition` (nuvem) | 139+ | 139+ (antes, com prefixo `webkit`) |
| `processLocally` (no aparelho) | 139+ | **não suporta** |
| `SpeechRecognition.available()` / `install()` (pacote de idioma) | 139+ | **não suporta** |

Ou seja, `recognition.processLocally = true` **não resolve** no celular. Mesmo no desktop, exige baixar um pacote de idioma (cerca de 60 MB por idioma, segundo a proposta do Chrome).

**Português:** a API aceita `lang = "pt-BR"`. **Não testado em celular** (a página de teste faz isso).

**Quem recebe o áudio:** a documentação do MDN não nomeia a empresa. Para o Chrome, é o serviço de voz do Google. Isso vem de conhecimento geral, **não de uma fonte que li hoje**, e vale confirmar na política de privacidade do Chrome antes de afirmar na demo. O que a usuária precisa saber, de qualquer forma, é que o áudio sai do celular e o Escudo não controla o que acontece com ele.

**Por que não serve como padrão no Escudo:** quebra o princípio "as provas não saem do celular" e a RNF04 de que o servidor não grava dados do caso. Quem fala por voz tende a contar o caso inteiro, em detalhe, justamente o conteúdo mais sensível.

## 2. `speechSynthesis` (texto para fala)

**Suporte:** Chrome Android desde a versão 33. É uma API do sistema: no Android, a voz vem do mecanismo de voz instalado no celular.

**O que se sabe sobre vozes em português (do projeto Readium, que testou em Pixel "puro"):**

- Em versões recentes do Android há muitas vozes de boa qualidade, mas **só o idioma do sistema e alguns populares vêm instalados**; as demais exigem baixar nas configurações.
- A maioria das vozes do Android tem **variante offline e variante online**.
- **O Chrome Android não devolve a lista real das vozes do usuário:** ele devolve uma lista não filtrada de idiomas e regiões. Então `getVoices()` pode listar `pt-BR` mesmo sem a voz instalada.
- A lista varia muito por fabricante, aparelho e versão do Android. O Readium só testou Pixel.

**Consequência:** não dá para confiar só no que `getVoices()` diz. Só **rodando no celular da demo, em modo avião**, sabemos se a voz pt-BR funciona local. A página de teste faz isso.

**Risco de privacidade:** se a voz usada for de rede (`localService === false`), o **texto** falado vai para um servidor. O texto das respostas pode repetir detalhes do caso. Por isso: só vozes locais.

**Segurança da usuária:** a resposta falada em voz alta pode ser ouvida por quem está perto. Pedir fones ou lugar seguro antes da primeira fala, e a **saída rápida deve chamar `speechSynthesis.cancel()` e desligar o microfone**.

## 3. Alternativa no aparelho: Whisper em WebAssembly

### Tamanho do download

Medido direto nos repositórios de modelos hoje (Hugging Face). Modelos **multilíngues** (os `.en` são só inglês e não servem):

| Modelo | Formato | Download |
| --- | --- | --- |
| tiny | whisper.cpp `q5_1` | **32 MB** |
| tiny | whisper.cpp `q8_0` | 44 MB |
| tiny | transformers.js, quantizado (encoder 10 MB + decoder 31 MB) | **≈ 41 MB** |
| base | whisper.cpp `q5_1` | 60 MB |
| base | transformers.js, quantizado (23 MB + 54 MB) | ≈ 77 MB |
| small | whisper.cpp `q5_1` | 190 MB |
| small | transformers.js, quantizado (92 MB + 157 MB) | ≈ 249 MB |

(Os somatórios do transformers.js assumem os arquivos `encoder_model_quantized` e `decoder_model_merged_quantized`; confirmar quando for implementar.) É um download **único**, que deve ser guardado no aparelho e feito no Wi-Fi.

### Precisão em português (artigo do Whisper, sem ajuste fino)

Taxa de erro de palavras (WER, menor é melhor), tabelas D.2.1, D.2.2 e D.2.4 do artigo original:

| Modelo | FLEURS (frases lidas) | Common Voice 9 (voluntários, mais próximo de voz de celular) | MLS (audiolivros) |
| --- | --- | --- | --- |
| tiny | 20,1% | **35,2%** | 31,3% |
| base | 13,0% | **23,7%** | 21,9% |
| small | 7,3% | 12,5% | 13,0% |
| medium | 5,0% | 8,1% | 9,0% |

**Leitura:** com *tiny*, em áudio de celular, **mais de 1 em cada 3 palavras sai errada**; com *base*, cerca de 1 em 4. Para uma usuária em sofrimento, falando baixo, com ruído, tende a ser pior (**inferência**: o artigo não mede esse cenário). Por isso a transcrição **precisa ser mostrada e editável** antes de qualquer envio, e o fluxo não pode agir sobre o texto sem a aprovação dela.

### Velocidade num celular comum

**Não achei medição confiável em celular.** O que existe:

- Desktop, Chrome, WASM de um fio, *tiny* só em inglês: cerca de 5,6× mais rápido que o tempo real em precisão total (blog de terceiros, não verificado). Celular fraco será bem mais lento; **não há número para extrapolar**.
- Um desenvolvedor relata que, no Android, o WebGPU aparecia mas o processo morria no meio da transcrição, e por isso usa só WASM com pesos quantizados (relato de blog).
- Risco conhecido de qualidade: o Whisper "alucina" texto quando recebe silêncio ou ruído. Mitigação: detectar voz (VAD) e só transcrever trechos com fala. Isso não foi testado aqui.

**Como medir (10 minutos):** no celular da demo, gravar uma frase de 10 s e cronometrar a transcrição. Resultado ≤ 10 s: Whisper serve. Maior que isso, ou falha: plano B.

### Outros cuidados de privacidade

- Hospedar os arquivos do modelo e do WASM **no nosso servidor**, não em CDN de terceiros, para não fazer chamadas externas ao ligar a voz.
- Rodar em Web Worker para não travar a tela, que precisa continuar com a saída rápida funcionando.

## 4. Texto de consentimento

Antes de ligar o microfone, **toda vez que o modo mudar** e na primeira vez de cada sessão. Linguagem simples, dois botões de peso igual, e escrever sempre como alternativa.

**A) Whisper no aparelho (recomendado):**

> **Falar em vez de escrever**
> Vou usar o microfone para escrever o que você disser. Sua voz fica só no seu celular: não é gravada nem enviada. Você vê o texto antes de enviar.
> Se tiver alguém por perto, prefira escrever ou use fones.
> [Ligar microfone]  [Prefiro escrever]

**B) Reconhecimento do Chrome (só plano B):**

> **Atenção: sua voz sai do celular**
> Para entender o que você fala, o Chrome envia o áudio a um serviço na internet. O Escudo não guarda o áudio, mas não controla o que esse serviço faz com ele.
> Se você prefere mais cuidado, escreva em vez de falar.
> [Entendi, ligar microfone]  [Prefiro escrever]

**C) Antes de o Escudo falar em voz alta (primeira vez):**

> **Ouvir a resposta**
> A resposta vai ser falada em voz alta. Use fones ou escolha um lugar onde ninguém ouça.
> [Ouvir]  [Só ler]

**Pendência:** revisar estes textos com quem tem experiência em atendimento a mulheres em situação de violência (a Ana Clara e a equipe de conteúdo).

## Decisões para a equipe

1. **Aceita Whisper no aparelho como padrão**, com o Chrome como plano B só em demo com dados de teste?
2. **Qual modelo:** *tiny* (≈ 41 MB, 35% de erro) ou *base* (≈ 77 MB, 24% de erro)? Recomendo começar por *base* se o celular da demo aguentar; senão *tiny*, com a transcrição editável.
3. **Voz de saída:** aceita "só voz local, senão texto"?

## Resultados no aparelho (preencher)

Abrir `docs/pesquisa/voz-teste-aparelho.html` no Chrome do celular da demo e colar aqui:

- [ ] Modelo e versão do Android / do Chrome:
- [ ] Existe voz pt-BR com `localService=true`? Ela fala em modo avião?
- [ ] `SpeechRecognition` funciona em pt-BR? Erro em modo avião?
- [ ] Tempo de transcrição de uma frase de 10 s com Whisper tiny e base:

## Fontes

- MDN: [SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition), [processLocally](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/processLocally), [Using the Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API).
- Compatibilidade: `@mdn/browser-compat-data` (dados do MDN), lido em 2026-12-05.
- Vozes: [Readium, SpeechSynthesis in browsers and OSes](https://readium.org/speech/docs/WebSpeech.html).
- Whisper: Radford et al., [Robust Speech Recognition via Large-Scale Weak Supervision](https://arxiv.org/abs/2212.04356), tabelas D.2.1, D.2.2, D.2.4.
- Tamanhos: Hugging Face, [Xenova/whisper-tiny](https://huggingface.co/Xenova/whisper-tiny), [Xenova/whisper-base](https://huggingface.co/Xenova/whisper-base), [Xenova/whisper-small](https://huggingface.co/Xenova/whisper-small), [ggerganov/whisper.cpp](https://huggingface.co/ggerganov/whisper.cpp).
- Velocidade (blogs de terceiros, baixa confiança): [benchmark Whisper tiny no navegador](https://makecaption.com/blog/whisper-tiny-in-browser-benchmark), [Running Whisper in the browser](https://dev.to/luizpixthru/running-whisper-in-the-browser-what-broke-and-how-i-fixed-it-j90).
