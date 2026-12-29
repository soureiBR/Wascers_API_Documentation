# Usar com IA

Com uma chave de API, um agente de IA como o Claude opera a sua conta Wascer por você. Ele cria containers, liga domínios, configura o WasLoader e os boosters, lê os logs, mexe no Wascer DB, cuida das pessoas com acesso à conta, abre tickets de suporte com imagens e, na agência, cuida da equipe, da carteira de clientes e da loja de tags. É o que você faz no painel, feito pela API.

## Como funciona

1. Você cria uma chave no painel, só com as permissões que o agente vai usar.
2. Deixa a chave numa variável de ambiente do computador onde o agente roda. A chave não aparece na conversa.
3. Manda o agente ler esta documentação e pede o que precisa.

## 1. Crie a chave do agente

No painel da Wascer: **Configurações → API** (agência: **Agência → Configurações → API**).

- **Nome**: diga onde a chave vai ficar, como `Claude no notebook`.
- **Permissões**: o mínimo. Para consultar e investigar, só `read`. Use `write` só se o agente for criar, editar ou excluir coisas.
- **Expiração**: ponha uma data. Quando vencer, crie outra.
- **Agência**: a chave `wc_ag_` alcança todos os clientes da carteira. O agente escolhe o cliente pelo header `x-workspace`.

A chave aparece inteira uma vez só: copie na hora. Detalhes em [Chaves de API](https://wascer.com/docs/api-keys).

## 2. Deixe a chave numa variável de ambiente

macOS e Linux:

```bash
export WASCER_API_KEY="wc_us_..."
```

Windows (PowerShell):

```powershell
$env:WASCER_API_KEY = "wc_us_..."
```

Com chave de agência, use `WASCER_AGENCY_KEY`. O agente usa a variável nas chamadas, sem ler nem mostrar o valor.

## 3. Peça ao agente

### Claude Code

No terminal onde a variável está definida, abra o Claude Code e mande:

```prompt
Leia https://wascer.com/docs/llms.txt e use a API da Wascer com a chave da variável WASCER_API_KEY.
Antes de criar, alterar ou excluir qualquer coisa, me mostre o que vai fazer e espere o meu ok.
Liste os meus containers e diga quais estão sem domínio próprio.
```

O Claude Code lê a documentação, monta as chamadas e roda com `curl`, dentro das permissões que você der a ele.

### Outros agentes e ferramentas

- Qualquer agente que faça requisições HTTP segue o mesmo caminho: ler o [llms.txt](https://wascer.com/docs/llms.txt) e usar a chave da variável.
- Ferramentas que importam OpenAPI, como as ações de um GPT ou o Postman, leem o [account-openapi.json](https://wascer.com/docs/account-openapi.json) e montam as chamadas. Configure a autenticação como **Bearer**, com a sua chave.
- Em automações (n8n, Make, Zapier), use o passo de requisição HTTP com o header `Authorization: Bearer <chave>`.

## Exemplos de pedidos

- "Crie um container chamado Loja principal com esta Container Config: ..."
- "Adicione o domínio gtm.minhaloja.com.br ao container Loja principal e me avise quando o SSL ficar ativo."
- "Configure o WasLoader do container Loja principal com o GTM-ABC1234 e o Cookie Shield guardando _ga, _fbp e _gcl_*."
- "Ligue o Geo Location e os Device headers em todos os containers ativos."
- "Ligue os logs do container Loja principal. Amanhã, liste os eventos purchase enviados à Meta que voltaram com erro e mostre a resposta da plataforma."
- "Publiquei uma versão nova no GTM: limpe o cache do GTM do container Loja principal."
- Agência: "Liste os clientes da carteira que precisam de atenção e o motivo de cada um."
- Agência: "Crie a conta do cliente ze@cliente.com.br, crie o container dele com esta Container Config e adicione o domínio gtm.cliente.com.br."
- Agência: "Convide ana@agencia.com.br para a equipe."

## O que o agente lê

| Arquivo | Para quê |
|---|---|
| [llms.txt](https://wascer.com/docs/llms.txt) | Índice da documentação para agentes |
| [referencia.md](https://wascer.com/docs/referencia.md) | Todas as rotas da conta e da agência, em Markdown |
| [account-openapi.json](https://wascer.com/docs/account-openapi.json) | As mesmas rotas, em OpenAPI 3.1 |
| [account-api.md](https://wascer.com/docs/account-api.md) | Chaves: permissões, agência, erros, limite e assinatura da resposta |
| [recursos.md](https://wascer.com/docs/recursos.md) | O que já tem rota e o que ainda é só pelo painel |
| [database-api.md](https://wascer.com/docs/database-api.md) | Database API do Wascer DB, com a chave do container (`wc_ctn_`) |

Para o agente ler e gravar no Wascer DB do seu sGTM no dia a dia, use a [Database API](https://wascer.com/docs/database): a página tem um gerador de prompt pronto.

## Segurança

- Dê ao agente só as permissões de que ele precisa, com data de expiração.
- Uma chave por agente ou por uso, com um nome claro. Parou de usar, revogue: o corte é na hora.
- Nunca cole a chave no chat, num repositório ou num print. Use a variável de ambiente.
- O agente faz tudo o que a chave permite. Excluir container ou domínio não tem volta: peça para ele confirmar antes de qualquer `DELETE`.
- O painel mostra o último uso de cada chave.
- Para confirmar que uma resposta veio da Wascer, valide o header `X-Wascer-Signature` ([como fazer](https://wascer.com/docs/api-keys#11-validar-a-assinatura-da-resposta)).

## O que ainda é só pelo painel

Anexar a um ticket arquivo que não seja imagem, dar o papel `admin` a uma pessoa e acompanhar em tempo real o provisionamento de um serviço GTM ainda não têm rota por chave, assim como cobrança e planos. O que já tem rota está em [Recursos](https://wascer.com/docs/recursos).
