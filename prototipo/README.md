# LIVA — protótipo navegável

Versão em código do protótipo da LIVA, com a mesma identidade visual do canvas. Não precisa de instalação nem de build.

## Rodar

```bash
cd prototipo
python3 -m http.server 5173
```

Abra <http://localhost:5173> no **Chrome** ou no **Edge**. Câmera, microfone e localização só funcionam em `localhost` ou HTTPS.

## Telas

| Rota | O que tem |
| --- | --- |
| `#/` | Página inicial |
| `#/chat` | Chat de acolhimento: perguntas guiadas, provas, orientação e renda (Defensoria) |
| `#/relatorio` | Relatório da denúncia e "Preciso contar o que aconteceu, mas não tenho intérprete" |
| `#/conversa` | "Estou conversando com alguém": comunicação presencial |
| `#/ajuda-perto` | "Encontre ajuda perto de você": mapa com DEAMs, delegacias, Defensorias e centros de referência |
| `#/preparar` | "Preparar meu atendimento", depois de escolher um local |
| `#/sinais` | "Meus sinais": ensinar e testar os sinais de Libras que a câmera reconhece |
| `#/equipe-sinais` | Área da equipe: gravar, treinar, avaliar e exportar o vocabulário que vem com a LIVA (fora do menu) |

## O que é real e o que depende de serviço externo

| Recurso | Situação |
| --- | --- |
| Leitura em voz alta | Real (`speechSynthesis`, voz do aparelho). Vozes marcadas "pela internet" enviam o texto ao provedor de voz |
| Fala para texto | Real (`SpeechRecognition`, Chrome/Edge). Usa o modo no aparelho quando existe; senão, o áudio vai ao servidor do navegador (no Chrome, Google), com aviso e consentimento |
| Câmera e gravação de sinais | Real (`getUserMedia`, `MediaRecorder`). O vídeo não sai da tela |
| **Libras → português pela câmera** | **Real, com vocabulário fechado.** Reconhece, no aparelho, os sinais cadastrados em "Meus sinais", um por vez. Não traduz frases livres (ver abaixo) |
| Português → Libras | VLibras (gov.br), carregado só com consentimento. Precisa de internet; a tradução pode falhar |
| Mapa | Leaflet + OpenStreetMap (blocos do OSM, com troca automática para CARTO se falharem). Locais pelo Nominatim e pelo Overpass. Busca por cidade ou endereço (Nominatim) e por CEP (ViaCEP) |
| Rota | Real, desenhada no mapa, a pé ou de carro, pelo servidor público de rotas do OpenStreetMap (`routing.openstreetmap.de`, OSRM). Links para OSM e Google Maps continuam |
| Barra de acessibilidade | Real, em todas as telas: tamanho da letra, alto contraste, VLibras, "Ouvir" (lê o texto tocado) e atalhos (`Alt + K` mostra a lista). Preferências só neste aparelho |
| Intérprete de Libras no local | Só aparece se o dado existir no OpenStreetMap. Nunca é suposto |
| Dados do caso | Só no navegador (`localStorage`), sem cifra nesta versão. Os requisitos pedem IndexedDB cifrado |

O botão "Preencher exemplo (demonstração)" do chat preenche respostas de exemplo para apresentações. Ele está rotulado e não finge tradução.

## Reconhecimento de Libras pela câmera

**Como funciona**

1. O [MediaPipe Hand Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker) (Google, código aberto) acha 21 pontos de cada mão em cada quadro. Roda no navegador (WebAssembly/GPU): o vídeo não sai do aparelho. Na primeira vez, o navegador baixa a biblioteca do jsDelivr e o modelo (cerca de 23 MB) do Google Storage.
2. Cada sinal vira uma sequência de pontos normalizados (forma da mão, posição e movimento), reamostrada para 12 quadros. Um sinal termina quando a mão sai da imagem ou fica parada por 0,7 s.
3. Um classificador por vizinho mais próximo compara com os exemplos gravados em "Meus sinais". Se a distância passa do limiar daquele sinal, ou se dois sinais empatam, a tela diz "Não reconheci com segurança" e não escreve nada.
4. O texto reconhecido cai no campo de mensagem (chat, modo Libras) ou no lado dela (conversa presencial), onde a pessoa revisa, corrige ou troca pela alternativa antes de enviar.

Código: `js/libras/maos.js` (modelo, características, segmentação, classificador) e `js/libras/camera-libras.js` (componente de câmera).

**Limites, sem disfarce**

- Só reconhece sinais que alguém cadastrou (3 exemplos cada), isolados. Não entende frases, expressões faciais nem a gramática da Libras.
- Funciona melhor com a mesma pessoa que gravou, boa luz e as mãos inteiras na imagem.
- O vocabulário fica no `localStorage` (`liva:sinais:v1`). Use "Exportar" e "Importar" para levar a outro aparelho.

**Como chegar a um tradutor de verdade.** Não encontramos API pública e pronta de Libras para português. Os caminhos viáveis:

- Treinar um modelo de sinais isolados com bases públicas, como [MINDS-Libras](https://zenodo.org/records/2667329) (20 sinais) e V-LIBRASIL (1.327 sinais), usando os mesmos pontos do MediaPipe (mãos, corpo e rosto). Trabalhos brasileiros relatam cerca de 80% a 90% de acerto em vocabulários pequenos.
- Validar o vocabulário com pessoas surdas e intérpretes, começando pelas palavras de uma delegacia ou de um atendimento.
- Para plugar um modelo próprio, troque `classificar()` em `js/libras/maos.js`, por exemplo por um modelo TensorFlow.js ou ONNX no navegador, ou por uma chamada a um servidor seu. A interface (revisar, corrigir, confirmar) já está pronta.

### Vocabulário da LIVA (sem cadastro da usuária): protótipo com MEDO → "Tenho medo"

1. Abra `#/equipe-sinais`. Escreva quem está sinalizando e marque se uma pessoa fluente validou o sinal.
2. "Gravar MEDO" grava 5 exemplos. "Gravar outros movimentos" grava 5 gestos que **não** são MEDO, para a LIVA não confundir qualquer gesto com o sinal. São necessários pelo menos 5 de cada.
3. "Treinar e avaliar" testa cada gravação contra as outras e, com 2 ou mais pessoas, cada pessoa contra as demais.
4. "Exportar arquivo" e substitua `data/sinais-base.json` (hoje vazio). A partir daí, qualquer aparelho reconhece o sinal.

No chat, "Comunicar em Libras" liga a câmera. Ao reconhecer MEDO, aparece "Tenho medo" em destaque, com confiança, Confirmar e enviar, Editar e Repetir o sinal. Sem modelo treinado, a tela diz "Reconhecimento de Libras indisponível". Nenhuma gravação real de MEDO foi feita ainda.

### Ligar um serviço externo de reconhecimento (sem cadastrar sinais)

Em **Meus sinais → Serviço de reconhecimento**, escolha "Serviço externo" e informe nome, URL (https) e chave. Nenhum serviço vem configurado. Até dezembro de 2026, não encontramos API pública de Libras para português: o Sinaliza AI está em lista de espera, sem API publicada, e o Sign-Speak só reconhece ASL. Quando um serviço liberar acesso, basta ele aceitar este formato, ou um pequeno servidor da equipe traduzir entre os dois.

Pedido (um por sinal, depois que a mão para ou sai da imagem):

```http
POST <url>
Content-Type: application/json
Authorization: Bearer <chave>      (só se houver chave)

{
  "formato": "liva-maos-v1",
  "idioma": "pt-BR",
  "duracao_ms": 1450,
  "quadros": [
    { "t": 0, "maos": [ { "lado": "Right", "pontos": [[0.512, 0.633, 0.0], ... 21 pontos ...] } ] }
  ]
}
```

`pontos` são os 21 pontos do MediaPipe Hands (x e y de 0 a 1 na imagem, z relativo ao pulso). O vídeo nunca é enviado.

Resposta esperada:

```json
{ "texto": "Socorro", "confianca": 0.9, "alternativas": ["Ajuda"] }
```

`texto` vazio significa "não reconheci". O serviço precisa liberar CORS para o endereço da LIVA. Se ele falhar ou demorar mais de 8 s, a LIVA usa os sinais cadastrados no aparelho e avisa na tela. A chave fica no `localStorage`, o que serve para o protótipo; em produção, ela deve ficar num servidor intermediário.

## Serviços externos usados

| Serviço | Para quê | Precisa configurar? |
| --- | --- | --- |
| jsDelivr + Google Storage | Biblioteca e modelo do MediaPipe (mãos) | Não. Para uso offline, copie `vision_bundle.mjs`, a pasta `wasm` e `hand_landmarker.task` para o projeto e troque as URLs em `maos.js` |
| OpenStreetMap (blocos, Nominatim, Overpass) e CARTO | Mapa e locais | Não. Para produção com muito uso, use servidor próprio ou um provedor pago, conforme as políticas de uso |
| routing.openstreetmap.de (FOSSGIS) | Rotas | Não. Uso moderado; para produção, use OSRM próprio |
| ViaCEP | CEP para endereço | Não |
| VLibras (gov.br) | Português para Libras | Não. Só carrega com consentimento |

O mapa precisa que o site envie o cabeçalho `Referer` (política `strict-origin-when-cross-origin`, no `index.html`): sem ele, o OpenStreetMap bloqueia os blocos do mapa.
