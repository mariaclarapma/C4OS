# lib

Código compartilhado entre as telas e as rotas de API. Não depende de nenhuma biblioteca.

| Arquivo | O que faz |
| --- | --- |
| [gatilhos.ts](gatilhos.ts) | `detectarGatilhos(texto)` devolve os gatilhos da RN04 presentes no texto (`ameaca`, `acesso`, `menor`, `suicidio`, `prazo`). Lista vazia: nenhum |
| [n8n.ts](n8n.ts) | `chamarN8n(caminho, opções)` repassa um pedido ao n8n com o segredo do servidor; se o n8n estiver fora, devolve 503 |
| [anonimizar.ts](anonimizar.ts) | `anonimizar(texto, nomes)` troca e-mail, link, @perfil, CPF, telefone e nomes por marcadores antes de mandar texto ao Claude (RNF03). `extrairContatos(texto)` tira os @perfis e links do print **antes** de anonimizar, para guardar como prova no aparelho |

## Como usar

```ts
import { detectarGatilhos } from "@/lib/gatilhos";
import { anonimizar } from "@/lib/anonimizar";

if (detectarGatilhos(mensagem).length > 0) abrirTelaDeAjuda();
const seguro = anonimizar(mensagem, [nomeDaUsuaria, nomeDoAgressor]);
```

- Rodar `detectarGatilhos` em **todo** texto que a usuária digitar ou falar, antes de qualquer chamada à IA.
- As expressões dos gatilhos vêm de [docs/triagem.md](../docs/triagem.md). Para mudar um gatilho, mude o documento e o código juntos: o teste falha se os dois ficarem diferentes.
- **Limite da anonimização:** um nome solto no meio da frase só é trocado se estiver na lista `nomes`. Passe sempre os nomes que o app já conhece.

## Testes

```sh
node --test "lib/*.test.ts"
```

Precisa do Node 22.18 ou mais novo, que roda TypeScript direto. Ou simplesmente `npm test`, que roda também os testes do n8n.
