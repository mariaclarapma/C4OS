# Workflows do n8n

| Arquivo | Workflow | Situação |
| --- | --- | --- |
| [05-delegacia-simulada.json](05-delegacia-simulada.json) | 5. Delegacia simulada (`POST /v1/denuncias` e `GET /v1/denuncias/{protocolo}`) | Pronto |

Contrato da API: [docs/api/openapi.yaml](../docs/api/openapi.yaml).

## Como o workflow 5 funciona

```
POST /v1/denuncias            → Valida e gera protocolo → Responde POST (201 ou 400)
GET  /v1/denuncias/:protocolo → Calcula status          → Responde GET  (200 ou 404)
```

- **Não grava nada (RN12).** O protocolo leva a UF e a data de Brasília, por exemplo `DEAM-DF-20261205-7K3Q`. O corpo da denúncia não é guardado nem devolvido.
- **Status sem banco.** No dia do envio, `recebida`; a partir do dia seguinte, `em_analise`.
- **Validação mínima:** `uf` (sigla de estado), `tipo_violencia` (lista com os 4 tipos) e `consentimento.aprovado_em` (RN18). Se faltar algo, responde 400 com a lista do que corrigir.
- O workflow já vem com o salvamento de execuções desligado.

## Subir e testar

1. Abra o Docker Desktop e suba o n8n com as variáveis de privacidade:

   ```sh
   docker run -d --name n8n -p 5678:5678 \
     -e N8N_DIAGNOSTICS_ENABLED=false \
     -e EXECUTIONS_DATA_SAVE_ON_SUCCESS=none \
     -e EXECUTIONS_DATA_SAVE_ON_ERROR=none \
     -e EXECUTIONS_DATA_SAVE_MANUAL_EXECUTIONS=false \
     -e EXECUTIONS_DATA_PRUNE=true \
     -v n8n_data:/home/node/.n8n n8nio/n8n
   ```

2. Em http://localhost:5678, crie a credencial **Header Auth** com nome `LIVA delegacia (Header Auth)`, header `X-Api-Key` e um valor secreto. Esse valor nunca vai para o repositório.
3. Importe `05-delegacia-simulada.json` (menu **Workflows → Import from File**). Nos dois nós de Webhook, escolha a credencial do passo 2.
4. Ative o workflow (chave **Active**).
5. Teste:

   ```sh
   # Envia uma denúncia: deve responder 201 com o protocolo
   curl -i -X POST http://localhost:5678/webhook/v1/denuncias \
     -H "X-Api-Key: SEU_SEGREDO" -H "Content-Type: application/json" \
     -d '{"uf":"DF","tipo_violencia":["sextorsao"],"consentimento":{"aprovado_em":"2026-12-05T09:40:00-03:00"}}'

   # Consulta o protocolo devolvido: deve responder 200 com status "recebida"
   curl -i http://localhost:5678/webhook/v1/denuncias/DEAM-DF-20261205-7K3Q -H "X-Api-Key: SEU_SEGREDO"

   # Sem o header: deve responder 403
   curl -i -X POST http://localhost:5678/webhook/v1/denuncias -d '{}'
   ```

O corpo completo de exemplo está na seção 10 de [docs/requisitos.md](../docs/requisitos.md).
