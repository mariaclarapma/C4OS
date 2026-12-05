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

## O que é real e o que depende de serviço externo

| Recurso | Situação |
| --- | --- |
| Leitura em voz alta | Real (`speechSynthesis`, voz do aparelho). Vozes marcadas "pela internet" enviam o texto ao provedor de voz |
| Fala para texto | Real (`SpeechRecognition`, Chrome/Edge). Usa o modo no aparelho quando existe; senão, o áudio vai ao servidor do navegador (no Chrome, Google), com aviso e consentimento |
| Câmera e gravação de sinais | Real (`getUserMedia`, `MediaRecorder`). O vídeo não sai da tela |
| **Libras → português pela câmera** | **Não implementado.** Depende de um modelo de reconhecimento de Libras. A tela diz isso e oferece escrita e frases prontas |
| Português → Libras | VLibras (gov.br), carregado só com consentimento. Precisa de internet; a tradução pode falhar |
| Mapa | Leaflet + OpenStreetMap (tiles e Overpass). Busca por cidade pelo Nominatim e por CEP pelo ViaCEP |
| Intérprete de Libras no local | Só aparece se o dado existir no OpenStreetMap. Nunca é suposto |
| Dados do caso | Só no navegador (`localStorage`), sem cifra nesta versão. Os requisitos pedem IndexedDB cifrado |

O botão "Preencher exemplo (demonstração)" do chat preenche respostas de exemplo para apresentações. Ele está rotulado e não finge tradução.
