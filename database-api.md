# Wascer Database API

API REST para ler e gravar no **Database** (store) do seu container sGTM da Wascer, sem depender de tags no GTM. É o mesmo banco que as tags Waster Store Writer/Read usam e que aparece na aba **Database** do container no painel.

Referência interativa: https://wascer.com/docs/database

## 1. Como começar

1. **Pegue a chave do container.** No painel da Wascer, abra o container e copie a **Chave de API do container** (começa com `wc_ctn_`), na Visão geral.
   - Cada container tem a sua, e ela abre só o banco dele.
   - A chave só funciona com o Wascer DB ligado no container.
   - Para cortar o acesso, use **Gerar nova chave**: as chaves anteriores do container deixam de valer.
   - Chaves antigas `pk_` continuam valendo no container até você gerar uma nova.
2. **Pegue o domínio do container**: o mesmo do seu GTM server-side (`<identificador>.soureicdn.com` ou o domínio próprio, na aba **Domínios** do container).
3. **Teste:** `curl -s "https://<domínio>/wascer-api/v1/store/collections" -H "Authorization: Bearer $WASCER_API_KEY"` deve listar as suas collections. Se vier `403`, confira a chave; `503`, confira se o Wascer DB está ligado e espere uns 2 minutos depois de ligar.

Para testar pelo navegador, abra https://wascer.com/docs/database, preencha domínio e API Key em "Conecte o seu container" e use **Try it out**.

## 2. URL base e autenticação

```
https://<host-do-container>/wascer-api/v1/store
```

Mande a chave no header de toda chamada:

```
Authorization: Bearer wc_ctn_...
```

A forma antiga, com a chave no caminho (`/wascer-api/<API_KEY>/v1/store`), ainda é aceita, mas deixa a chave na URL. Prefira o header.

## 3. Modelo de dados

- **Collection**: agrupa documentos. Nome `^[a-zA-Z0-9_-]{1,64}$`.
- **Documento**: `{ document_key, collection, data, created_at, updated_at }`.
  - `document_key`: único na collection, até 2054 caracteres.
  - `data`: objeto JSON livre, até 500 KB.
- **Retenção**: documentos expiram 90 dias após a criação (ou antes, com `ttl` em segundos na criação). Atualizar não renova o prazo.
- Inteiros acima de 2^53 (ex.: IDs de pedido longos) são devolvidos como string.

## 4. Endpoints

| Método | Caminho (após a URL base) | O que faz |
|---|---|---|
| GET | `/collections` | Lista as collections → `{ collections: [...] }` |
| POST | `/collections` | Cria collection: `{ "name": "purchases" }` |
| GET | `/collections/{c}/documents?limit=50&order=DESC&cursor=…` | Lista por data de criação (até 500 por página) |
| POST | `/collections/{c}/documents` | Cria: `{ "document_key": "...", "data": {...}, "ttl": 0 }` (409 se a chave existir) |
| GET | `/collections/{c}/documents/{key}` | Lê um documento |
| PUT | `/collections/{c}/documents/{key}` | Cria ou substitui: `{ "data": {...} }` |
| PATCH | `/collections/{c}/documents/{key}` | Mescla campos no primeiro nível: `{ "data": {...} }` |
| DELETE | `/collections/{c}/documents/{key}` | Remove (204) |
| POST | `/collections/{c}/documents/query` | Busca por campo do `data` (ver seção 5) |

Listagens devolvem `{ documents, next_cursor, order, limit }`. Para a próxima página, repita a chamada com `cursor=<next_cursor>` até `next_cursor` ser `null`.

## 5. Encontrar documentos (ex.: compras com gclid)

Use a busca por campo. Ela filtra pelo conteúdo do `data`, do mais recente para o mais antigo:

```
POST /collections/{c}/documents/query
{"filter":{"conditions":[{"field":"gclid","operator":"exists"}]}}
```

- Operadores: `equal`, `not-equal`, `exists`, `not-exists`, `contains`, `not-contains`, `gt`/`gte`/`lt`/`lte`; combine com `{"operator":"and"|"or","conditions":[...]}` (até 10 condições). Campo aninhado com ponto: `user_data.email`.
- Limite a janela com `created_after` / `created_before` (ISO 8601) no corpo.
- Cada chamada lê no máximo 1000 documentos e devolve `{ documents, next_cursor, scanned, order, limit }`. Enquanto `next_cursor` não for `null`, repita com `"cursor":"<next_cursor>"`: página vazia com `next_cursor` preenchido não quer dizer que acabou.
- Se você controla a gravação, salve já pensando na consulta: uma collection por tipo (ex.: `purchases`) e a `document_key` igual ao ID que você vai procurar (ex.: número do pedido), para ler direto com `GET /collections/purchases/documents/{pedido}`.

Se a busca responder erro em vez de JSON da API, o container ainda está numa versão antiga: liste com `GET /collections/{c}/documents?order=DESC&limit=500`, siga o `next_cursor` e filtre do seu lado.

## 6. Erros

Corpo: `{ "code": "...", "message": "..." }`.

| HTTP | code | Causa comum |
|---|---|---|
| 400 | `WASCER_INVALID_REQUEST` | Corpo, filtro, cursor ou nome inválido |
| 403 | `WASCER_FORBIDDEN` | Chave errada, trocada ou de outro container, ou header fora do formato `Bearer <chave>` |
| 404 | `WASCER_NOT_FOUND` | Documento inexistente |
| 409 | `WASCER_CONFLICT` | `document_key` já existe (no POST de criação) |
| 413 | `WASCER_PAYLOAD_TOO_LARGE` | `data` acima de 500 KB |
| 503 | `WASCER_FEATURE_DISABLED` | API não ativa no container (ligue o Wascer DB e aguarde ~2 min) |

## 7. Exemplos

```bash
BASE="https://<host-do-container>/wascer-api/v1/store"
AUTH="Authorization: Bearer $WASCER_API_KEY"

curl -s "$BASE/collections" -H "$AUTH"

curl -s "$BASE/collections/purchases/documents?limit=10&order=DESC" -H "$AUTH"

curl -s -X POST "$BASE/collections/purchases/documents/query" -H "$AUTH" \
  -H 'Content-Type: application/json' \
  -d '{"filter":{"conditions":[{"field":"gclid","operator":"exists"}]}}'

curl -s -X PUT "$BASE/collections/purchases/documents/ORDER-123" -H "$AUTH" \
  -H 'Content-Type: application/json' \
  -d '{"data":{"gclid":"Cj0KCQ...","value":199.9}}'
```

## 8. Instruções para agentes de IA

- Comece por `GET /collections` e por uma listagem com `limit=5` para entender o formato de `data` antes de filtrar.
- Para encontrar registros por campo, use `POST /collections/{c}/documents/query` e siga `next_cursor` até `null`; não conclua que não há resultados enquanto houver `next_cursor`. Se a rota não existir no container, liste com `order=DESC&limit=500` e filtre localmente.
- Não escreva nem apague (POST/PUT/PATCH/DELETE) sem pedido explícito do usuário.
- Não repita a API key em respostas, logs ou arquivos; prefira a variável `WASCER_API_KEY`.
