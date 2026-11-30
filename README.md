# Wascer API

Documentação pública em https://wascer.com/docs. O site wascer.com lê este projeto do Cloudflare Pages (`wascer-docs`) pelo wascer-docs.pages.dev, então cada merge no `main` publica sozinho lá também.

- `functions/_middleware.js`: o endereço antigo, docs.wascer.com, leva com 301 para a mesma página em wascer.com/docs. Nos outros endereços ele só repete o CORS do `_headers`, que não vale para resposta que passa por Function.

- `index.html`: Swagger UI. Aceita `#base_url=<host>&api_key=<pk_…>` para abrir já preenchido.
- `openapi.json`: especificação da Database API, exportada do `/swagger-json` do `soureiBR/proxy-loader-api`.
- `account-api.md` + `api-keys.html`: guia das chaves de API da conta (`wc_us_`/`wc_ag_`), mesma mecânica do guia da Database API.
- `database-api.md` e `llms.txt`: guia em Markdown para humanos e agentes de IA; `guia.html` mostra o mesmo `.md` formatado. O gerador de prompt pra agente de IA fica na home. `theme.js` controla o tema claro/escuro. Ao mudar `wascer.css` ou `theme.js`, troque o `?v=` nos HTMLs pra ninguém ficar com a cópia antiga.
- `wascer.css`: cores e fontes da marca, tiradas do `email-brand.ts` do wascer-mono.

Ao mudar rotas no `proxy-loader-api`, exporte de novo o `/swagger-json` e preserve `info.description` e `servers` deste arquivo.
