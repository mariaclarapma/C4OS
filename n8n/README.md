# Workflows do n8n

| Arquivo | Workflow | Rota | Issue |
| --- | --- | --- | --- |
| [02-chat.json](02-chat.json) | 2. Chat de acolhimento com o Claude | `POST /webhook/chat` | #23 |
| [03-provas.json](03-provas.json) | 3. Detecção de provas no texto do OCR | `POST /webhook/provas` | #24 |
| [04-envio-delegacia.json](04-envio-delegacia.json) | 4. Envio do relatório à delegacia | `POST /webhook/envio-delegacia` | #20 |
| [05-delegacia-simulada.json](05-delegacia-simulada.json) | 5. Delegacia simulada | `POST /webhook/v1/denuncias` e `GET /webhook/v1/denuncias/{protocolo}` | #4 |

Contrato da delegacia: [docs/api/openapi.yaml](../docs/api/openapi.yaml).

## Como está organizado

- **Não edite os JSON à mão.** O código de cada nó Code está em [src/](src/). Depois de mudar um arquivo de `src/`, rode `node n8n/gerar.mjs` para gerar os JSON de novo.
- Os gatilhos do workflow 2 vêm de [lib/gatilhos.ts](../lib/gatilhos.ts), os mesmos que o app usa.
- **Testes do código dos nós:** `node --test "n8n/src/*.test.mjs"` (Node 22.18 ou mais novo).
- Todos os workflows vêm com o salvamento de execuções desligado (RN12).

```
2 e 3: Webhook → Prepara pedido → Já tem resposta? ─sim→ Responde
                                         └─não→ Claude → Lê resposta → Responde
4:     Webhook → Valida denúncia → Válida? ─sim→ Delegacia (workflow 5) → Responde protocolo
                                         └─não→ Responde erro (400)
5:     Webhook → Valida e gera protocolo → Responde (201 ou 400)
       Webhook → Calcula status → Responde (200 ou 404)
```

### Workflow 2: chat

Recebe `{ "mensagens": [{ "role": "user" | "assistant", "content": "..." }], "tipos": ["sextorsao"] }`, com o texto **já anonimizado** pelo app (`lib/anonimizar.ts`). Devolve `{ resposta, tipos, gravidade, escalar, fontes }`.

1. **Gatilhos primeiro.** Se a última mensagem tem gatilho da RN04, responde na hora com gravidade crítica e `escalar: true`, sem chamar o Claude. Risco de suicídio mostra o CVV.
2. **Base jurídica no prompt.** Lê de `/base-juridica` (a pasta `docs/base-juridica` montada no container) os arquivos do tipo do caso, mais `direitos.md` e `mitos.md`. Sem tipo definido, manda os 4.
3. **Claude** (`claude-opus-5-5`, esforço `low`, saída em JSON garantida por `json_schema`). A base vai em cache, então as mensagens seguintes da conversa custam menos.
4. **Qualquer falha** (erro, recusa, resposta cortada) devolve **503 `ia_indisponivel`**. O app então segue pela árvore fixa (RNF16).

### Workflow 3: provas

Recebe `{ "texto": "..." }`: só o texto do OCR, já anonimizado. Devolve `{ data_hora, ameaca, prazo, valor, resumo, escalar }`. **Perfis e links o app tira no aparelho**, antes de anonimizar, com `extrairContatos` de `lib/anonimizar.ts`. Assim o perfil do agressor fica na prova, mas não vai para a IA.

## Subir e testar

1. Abra o Docker Desktop. Na raiz do repositório, copie `.env.example` para `.env` e troque `N8N_ENCRYPTION_KEY`.
2. `docker compose up -d`. O n8n abre em http://localhost:5678 (crie a conta local na primeira vez).
3. Crie 3 credenciais do tipo **Header Auth** em **Credentials → Add credential**. Os valores nunca vão para o repositório:

   | Nome da credencial | Name (header) | Value |
   | --- | --- | --- |
   | `LIVA app (Header Auth)` | `X-Api-Key` | Um segredo que só o Next.js vai conhecer |
   | `LIVA delegacia (Header Auth)` | `X-Api-Key` | Outro segredo, só da delegacia simulada |
   | `Anthropic API (x-api-key)` | `x-api-key` | A chave da API da Anthropic (console.anthropic.com) |

4. Importe os 4 JSON (**Workflows → Import from File**). Em cada nó com cadeado (Webhook, Claude, Delegacia), escolha a credencial certa.
5. Ative os 4 workflows (chave **Active**).
6. Teste (troque `SEGREDO_APP` e `SEGREDO_DELEGACIA`):

   ```sh
   # Workflow 5: deve devolver 201 com o protocolo
   curl -i -X POST http://localhost:5678/webhook/v1/denuncias \
     -H "X-Api-Key: SEGREDO_DELEGACIA" -H "Content-Type: application/json" \
     -d '{"uf":"DF","tipo_violencia":["sextorsao"],"consentimento":{"aprovado_em":"2026-12-05T09:40:00-03:00"}}'

   # Workflow 4: o mesmo, passando pelo envio; deve devolver o protocolo
   curl -i -X POST http://localhost:5678/webhook/envio-delegacia \
     -H "X-Api-Key: SEGREDO_APP" -H "Content-Type: application/json" \
     -d '{"uf":"DF","tipo_violencia":["sextorsao"],"consentimento":{"aprovado_em":"2026-12-05T09:40:00-03:00"}}'

   # Workflow 2 com gatilho: responde na hora, sem gastar a API
   curl -i -X POST http://localhost:5678/webhook/chat \
     -H "X-Api-Key: SEGREDO_APP" -H "Content-Type: application/json" \
     -d '{"mensagens":[{"role":"user","content":"ele disse que tenho até amanhã"}]}'

   # Workflow 2 com o Claude
   curl -i -X POST http://localhost:5678/webhook/chat \
     -H "X-Api-Key: SEGREDO_APP" -H "Content-Type: application/json" \
     -d '{"mensagens":[{"role":"user","content":"Vazaram fotos minhas num grupo. É crime?"}],"tipos":["vazamento"]}'

   # Sem o header: deve devolver 403
   curl -i -X POST http://localhost:5678/webhook/chat -d '{}'
   ```

Se o workflow 2 der erro ao ler a base jurídica, confira se o `docker-compose.yml` tem `NODE_FUNCTION_ALLOW_BUILTIN=fs` e o volume `./docs/base-juridica:/base-juridica:ro`.
