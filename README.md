# Wascer API

Documentação pública em https://wascer.com/docs. O site wascer.com lê este projeto do Cloudflare Pages (`wascer-docs`) pelo wascer-docs.pages.dev, então cada merge no `main` publica sozinho lá também.

- `functions/_middleware.js`: o endereço antigo, docs.wascer.com, leva com 301 para a mesma página em wascer.com/docs. Nos outros endereços ele só repete o CORS do `_headers`, que não vale para resposta que passa por Function.

- `index.html`: página inicial, com os cartões das seções. Quem chega com `#base_url=…&api_key=…` (o painel abre assim), `#ia` ou `#referencia` segue para `database.html` com o mesmo fragmento.
- `database.html`: Swagger UI da Database API. Aceita `#base_url=<host>&api_key=<pk_…>` para abrir já preenchido.
- `openapi.json`: especificação da Database API, exportada do `/swagger-json` do `soureiBR/proxy-loader-api`.
- `referencia.md` + `referencia.html` e `account-openapi.json`: todas as rotas da API da conta que aceitam chave (`wc_us_`/`wc_ag_`), em Markdown e em OpenAPI 3.1. Gerados por script a partir do OpenAPI do backend, com os textos em português revisados contra o código. Ao mudar uma rota que aceita chave, gere de novo; não edite só um dos dois.
- `account-api.md` + `api-keys.html`: guia das chaves de API da conta, mesma mecânica do guia da Database API.
- `recursos.md` + `recursos.html`: tudo o que a Wascer faz e o que já tem rota por chave. Quando uma área ganhar rota, troque "Em breve" pelo link da referência.
- `ia.md` + `ia.html`: como conectar o Claude ou outro agente de IA à conta com uma chave.
- `database-api.md` e `llms.txt`: guia em Markdown para humanos e agentes de IA; `guia.html` mostra o mesmo `.md` formatado. O gerador de prompt da Database API fica em `database.html`. `theme.js` controla o tema claro/escuro. Ao mudar `wascer.css` ou `theme.js`, troque o `?v=` nos HTMLs pra ninguém ficar com a cópia antiga.
- `wascer.css`: cores e fontes da marca, tiradas do `email-brand.ts` do wascer-mono.

Página nova: copie o `api-keys.html`, troque o `.md` e o item ativo do menu, e ponha o item no menu de todas as páginas (inclusive o `404.html`, com caminho absoluto). Para entrar no sitemap do wascer.com, a página também precisa estar em `API_DOCS_PAGES`, no proxy do site.

Ao mudar rotas no `proxy-loader-api`, exporte de novo o `/swagger-json` e preserve `info.description` e `servers` deste arquivo.
