# Referência da API da conta

Todas as rotas que aceitam chave de API, com parâmetros, corpo, resposta, erros e exemplo. Com uma chave só, um sistema ou um agente de IA faz pela API o que você faz no painel nestas áreas. Para criar a chave e entender as permissões, veja [Chaves de API](https://wascer.com/docs/api-keys).

O resumo por área está em [Recursos](https://wascer.com/docs/recursos). A mesma referência, em formato de máquina: [account-openapi.json](https://wascer.com/docs/account-openapi.json).

## Como chamar

- URL base: `https://waster.sourei.com.br`
- Chave no header: `Authorization: Bearer <chave>`. Chave de conta começa com `wc_us_`; de agência, com `wc_ag_`.
- Mande um `x-request-id` (UUID) em cada chamada. Ele volta na resposta e ajuda o suporte a achar a sua requisição.
- Corpo em JSON, com `Content-Type: application/json`.
- Permissão exigida pelo método: `GET` pede `read`; `POST`, `PUT`, `PATCH` e `DELETE` pedem `write`. Quem tem `write` também lê.
- Agência operando um cliente: nas rotas marcadas "chave de conta ou de agência", mande também `x-workspace: <workspaceId do cliente>`. O `workspaceId` vem em [Listar a carteira de clientes](#listar-a-carteira-de-clientes). Nas rotas "só chave de agência", não mande `x-workspace`.
- Sucesso: trate qualquer status `2xx` como sucesso. A maioria responde `200`.
- Erros vêm em JSON com `message` e, quando a rota define, um `code` estável. Decida pelo `code`, nunca pelo texto da `message`.
- Container ou recurso de outra conta é tratado como se não existisse.
- Limite: 120 requisições por minuto por chave. Passou disso: `429` com `Retry-After`.

Erros que valem para todas as rotas:

| Status | Código | Quando |
|---|---|---|
| `400` |  | `x-workspace` faltando, sobrando ou malformado, ou parâmetro obrigatório faltando |
| `401` |  | Chave ausente, inválida, revogada ou vencida |
| `403` | `insufficient_scope` | A chave não tem a permissão que o método pede |
| `403` |  | Rota fechada para chave, ou cliente fora da carteira da agência |
| `429` | `rate_limited` | Passou de 120 requisições por minuto |

Variáveis usadas nos exemplos:

```bash
export WASCER_API_KEY="wc_us_..."     # chave de conta (ou de agência, com x-workspace)
export WASCER_AGENCY_KEY="wc_ag_..."  # chave de agência, nas rotas da agência
export CONTAINER_ID="..."             # containerId que vem em GET /list
```

## Todas as rotas

| Área | O que faz | Método e caminho | Chave | Permissão |
|---|---|---|---|---|
| Containers | [Listar containers](#listar-containers) | `GET /list` | conta ou agência | `read` |
| Containers | [Ver um container](#ver-um-container) | `GET /info` | conta ou agência | `read` |
| Containers | [Criar container](#criar-container) | `POST /createContainer` | conta ou agência | `write` |
| Containers | [Trocar a configuração do container](#trocar-a-configuracao-do-container) | `PUT /containers/{containerId}` | conta ou agência | `write` |
| Containers | [Atualizar a versão do GTM](#atualizar-a-versao-do-gtm) | `POST /containers/{containerId}/update-gtm` | conta ou agência | `write` |
| Containers | [Excluir container](#excluir-container) | `DELETE /delete/{containerId}` | conta ou agência | `write` |
| Métricas e uso | [Requisições por dia](#requisicoes-por-dia) | `GET /requests/daily` | conta ou agência | `read` |
| Métricas e uso | [Requisições dos últimos 30 dias](#requisicoes-dos-ultimos-30-dias) | `GET /metrics/requests/last-30-days` | conta ou agência | `read` |
| Métricas e uso | [Requisições ao longo do tempo](#requisicoes-ao-longo-do-tempo) | `GET /metrics` | conta ou agência | `read` |
| Métricas e uso | [Requisições por host](#requisicoes-por-host) | `GET /metrics/requests/by-host` | conta ou agência | `read` |
| Métricas e uso | [Detalhes das requisições](#detalhes-das-requisicoes) | `GET /metrics/requests/volume` | conta ou agência | `read` |
| Métricas e uso | [Uso da conta no mês](#uso-da-conta-no-mes) | `GET /usage-analytics` | conta ou agência | `read` |
| Métricas e uso | [Percentual do limite usado](#percentual-do-limite-usado) | `GET /usage-warning/requests` | conta ou agência | `read` |
| Domínios próprios | [Adicionar domínio](#adicionar-dominio) | `POST /containers/{containerId}/custom-domains` | conta ou agência | `write` |
| Domínios próprios | [Listar domínios](#listar-dominios) | `GET /containers/{containerId}/custom-domains` | conta ou agência | `read` |
| Domínios próprios | [Ver status do domínio](#ver-status-do-dominio) | `GET /custom-domains/{id}/status` | conta ou agência | `read` |
| Domínios próprios | [Remover domínio](#remover-dominio) | `DELETE /custom-domains/{id}` | conta ou agência | `write` |
| WasLoader e Cookie Shield | [Ver o WasLoader](#ver-o-wasloader) | `GET /containers/{containerId}/custom-loader` | conta ou agência | `read` |
| WasLoader e Cookie Shield | [Criar o WasLoader](#criar-o-wasloader) | `POST /containers/{containerId}/custom-loader` | conta ou agência | `write` |
| WasLoader e Cookie Shield | [Editar o WasLoader](#editar-o-wasloader) | `PUT /containers/{containerId}/custom-loader` | conta ou agência | `write` |
| Boosters | [Event Delay](#event-delay) | `PATCH /containers/{containerId}/request-delay` | conta ou agência | `write` |
| Boosters | [User ID](#user-id) | `PATCH /containers/{containerId}/user-id` | conta ou agência | `write` |
| Boosters | [Geo Location](#geo-location) | `PATCH /containers/{containerId}/geo-headers` | conta ou agência | `write` |
| Boosters | [Device headers](#device-headers) | `PATCH /containers/{containerId}/device-headers` | conta ou agência | `write` |
| Boosters | [Click ID Restorer](#click-id-restorer) | `PATCH /containers/{containerId}/click-id-restorer` | conta ou agência | `write` |
| sGTM Preview Config | [Ligar o preview](#ligar-o-preview) | `POST /containers/{containerId}/sidecar-proxy/enable` | conta ou agência | `write` |
| sGTM Preview Config | [Desligar o preview](#desligar-o-preview) | `POST /containers/{containerId}/sidecar-proxy/disable` | conta ou agência | `write` |
| sGTM Preview Config | [Ver o status do preview](#ver-o-status-do-preview) | `GET /containers/{containerId}/sidecar-proxy/status` | conta ou agência | `read` |
| Cache do GTM | [Ligar o cache do GTM](#ligar-o-cache-do-gtm) | `POST /gtm-cache/{id}/enable` | conta ou agência | `write` |
| Cache do GTM | [Desligar o cache do GTM](#desligar-o-cache-do-gtm) | `POST /gtm-cache/{id}/disable` | conta ou agência | `write` |
| Cache do GTM | [Limpar o cache do GTM](#limpar-o-cache-do-gtm) | `POST /gtm-cache/{id}/purge` | conta ou agência | `write` |
| Logs do sistema | [Ver a coleta de logs](#ver-a-coleta-de-logs) | `GET /containers/{containerId}/tracking-logs/config` | conta ou agência | `read` |
| Logs do sistema | [Ligar ou desligar a coleta de logs](#ligar-ou-desligar-a-coleta-de-logs) | `PATCH /containers/{containerId}/tracking-logs/config` | conta ou agência | `write` |
| Logs do sistema | [Listar logs](#listar-logs) | `GET /containers/{containerId}/tracking-logs` | conta ou agência | `read` |
| Logs do sistema | [Listar tipos de evento](#listar-tipos-de-evento) | `GET /containers/{containerId}/tracking-logs/event-types` | conta ou agência | `read` |
| Logs do sistema | [Ver um log](#ver-um-log) | `GET /containers/{containerId}/tracking-logs/{logId}` | conta ou agência | `read` |
| Logs do sistema | [Ver logs relacionados](#ver-logs-relacionados) | `GET /containers/{containerId}/tracking-logs/{logId}/related` | conta ou agência | `read` |
| Wascer DB | [Ligar o Wascer DB](#ligar-o-wascer-db) | `POST /containers/{containerId}/database/enable` | conta ou agência | `write` |
| Wascer DB | [Ligar o Wascer DB pelo ID no corpo](#ligar-o-wascer-db-pelo-id-no-corpo) | `POST /partners/database/activate` | conta ou agência | `write` |
| Wascer DB | [Desligar o Wascer DB](#desligar-o-wascer-db) | `POST /partners/database/deactivate` | conta ou agência | `write` |
| Wascer DB | [Ligar o preview do banco](#ligar-o-preview-do-banco) | `POST /partners/database/debug-header/enable` | conta ou agência | `write` |
| Wascer DB | [Desligar o preview do banco](#desligar-o-preview-do-banco) | `POST /partners/database/debug-header/disable` | conta ou agência | `write` |
| Wascer DB | [Listar documentos](#listar-documentos) | `GET /partners/database/data` | conta ou agência | `read` |
| Wascer DB | [Editar um documento](#editar-um-documento) | `PATCH /partners/database/data` | conta ou agência | `write` |
| Wascer DB | [Apagar um campo do documento](#apagar-um-campo-do-documento) | `DELETE /partners/database/data` | conta ou agência | `write` |
| Wascer DB | [Listar coleções](#listar-colecoes) | `GET /database/container/{containerId}/collections` | conta ou agência | `read` |
| Wascer DB | [Criar coleção](#criar-colecao) | `POST /database/container/{containerId}/collections` | conta ou agência | `write` |
| Wascer DB | [Mover um documento de coleção](#mover-um-documento-de-colecao) | `PATCH /database/container/{containerId}/document/{documentKey}/collection` | conta ou agência | `write` |
| Wascer DB | [Apagar um documento](#apagar-um-documento) | `DELETE /database/container/{containerId}/document/{documentKey}` | conta ou agência | `write` |
| n8n e Evolution | [Listar as aplicações](#listar-as-aplicacoes) | `GET /apps` | conta | `read` |
| n8n e Evolution | [Ligar uma aplicação](#ligar-uma-aplicacao) | `PUT /apps/{product}` | conta | `write` |
| n8n e Evolution | [Remover uma aplicação](#remover-uma-aplicacao) | `DELETE /apps/{product}` | conta | `write` |
| n8n e Evolution | [Trocar a senha do n8n](#trocar-a-senha-do-n8n) | `PUT /apps/n8n/password` | conta | `write` |
| n8n e Evolution | [Gerar chave nova da Evolution](#gerar-chave-nova-da-evolution) | `POST /apps/evolution/key` | conta | `write` |
| Agência | [Ver os dados da agência](#ver-os-dados-da-agencia) | `GET /partners/me` | agência | `read` |
| Agência | [Editar os dados da agência](#editar-os-dados-da-agencia) | `PATCH /partners/me` | agência | `write` |
| Agência | [Ver o onboarding da agência](#ver-o-onboarding-da-agencia) | `GET /partners/me/onboarding` | agência | `read` |
| Agência | [Atualizar o onboarding da agência](#atualizar-o-onboarding-da-agencia) | `PATCH /partners/me/onboarding` | agência | `write` |
| Agência | [Listar a equipe](#listar-a-equipe) | `GET /partners/me/members` | agência | `read` |
| Agência | [Trocar o papel de um membro](#trocar-o-papel-de-um-membro) | `PATCH /partners/me/members/{userId}/role` | agência | `write` |
| Agência | [Remover um membro](#remover-um-membro) | `DELETE /partners/me/members/{userId}` | agência | `write` |
| Agência | [Convidar para a equipe](#convidar-para-a-equipe) | `POST /partners/me/members/invites` | agência | `write` |
| Agência | [Listar convites da equipe](#listar-convites-da-equipe) | `GET /partners/me/members/invites` | agência | `read` |
| Agência | [Reenviar convite da equipe](#reenviar-convite-da-equipe) | `POST /partners/me/members/invites/{id}/resend` | agência | `write` |
| Agência | [Cancelar convite da equipe](#cancelar-convite-da-equipe) | `DELETE /partners/me/members/invites/{id}` | agência | `write` |
| Agência | [Listar a carteira de clientes](#listar-a-carteira-de-clientes) | `GET /partners/me/wallet` | agência | `read` |
| Agência | [Criar conta de cliente](#criar-conta-de-cliente) | `POST /partners/me/accounts` | agência | `write` |
| Agência | [Vincular conta existente](#vincular-conta-existente) | `POST /partners/me/accounts/link` | agência | `write` |
| Agência | [Listar convites de vínculo](#listar-convites-de-vinculo) | `GET /partners/me/accounts/link` | agência | `read` |
| Agência | [Reenviar convite de vínculo](#reenviar-convite-de-vinculo) | `POST /partners/me/accounts/link/resend` | agência | `write` |

## Containers

O container é o servidor do Google Tag Manager server-side (sGTM) que a Wascer hospeda para você. Cada um tem um `containerId` (UUID, usado nas rotas) e um `identifier` (nome curto que forma o endereço padrão).

Para criar ou trocar a configuração, você precisa da chave de configuração do container server no GTM (Container Config). Ela aparece no GTM quando você escolhe provisionar o servidor de tags manualmente. Passo a passo na [central de ajuda](https://wascer.com/br/helpdesk/primeiros-passos-com-hospedagem-sgtm/criar-um-container-server-no-google-tag-manager).

### Listar containers

`GET /list` · Leitura (`read`) · chave de conta ou de agência

Lista os containers da conta, com busca, filtros e paginação. Cada item traz o uso do mês e os domínios próprios.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `identifier` | query | string | não | Filtra pelo identificador. |
| `name` | query | string | não | Filtra pelo nome (trecho do nome). |
| `status` | query | string | não | Filtra pelo status. Outro valor devolve `400` com o código `invalid_status`. Valores: `active`, `inactive`, `suspended`. |
| `search` | query | string | não | Busca um trecho no nome ou no identificador, sem diferenciar maiúsculas. |
| `perPage` | query | number | não | Itens por página. |
| `page` | query | number | não | Página, a partir de 1. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `containers` | object[] | Os containers da página. |
| `containers[].userId` | string | ID do dono da conta. |
| `containers[].containerId` | string | ID do container, usado nas outras rotas. |
| `containers[].name` | string | Nome do container. |
| `containers[].status` | string | Status: `active`, `inactive` ou `suspended`. |
| `containers[].identifier` | string | Identificador do container. |
| `containers[].resources` | object | Recursos alocados pelo plano. |
| `containers[].resources.cpu` | number | CPU do container, em núcleos. |
| `containers[].resources.memory` | number | Memória do container, em MB. |
| `containers[].resources.totalCapacity` | object | Capacidade total do plano. |
| `containers[].resources.totalCapacity.cpu` | number | CPU total, em núcleos. |
| `containers[].resources.totalCapacity.memory` | number | Memória total, em MB. |
| `containers[].requestsThisMonth` | number | Requisições do container no mês corrente. Não vem se a consulta de uso falhar. |
| `containers[].domains` | object | Domínios próprios. Não vem se a consulta de domínios falhar. |
| `containers[].domains.primary` | string | Domínio principal: o ativo mais antigo; sem ativo, o mais antigo cadastrado; sem domínio, `null`. |
| `containers[].domains.count` | number | Quantos domínios próprios o container tem. |
| `pagination` | object | Paginação. |
| `pagination.total` | number | Total de containers. |
| `pagination.page` | number | Página atual. |
| `pagination.perPage` | number | Itens por página. |
| `pagination.totalPages` | number | Total de páginas. |
| `pagination.hasNextPage` | boolean | Se existe página depois desta. |
| `pagination.hasPreviousPage` | boolean | Se existe página antes desta. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` | `invalid_status` | O `status` não é `active`, `inactive` nem `suspended`. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/list?status=active&perPage=50" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Ver um container

`GET /info` · Leitura (`read`) · chave de conta ou de agência

Traz os dados de um container: status, chave de configuração, versão do GTM e quais recursos estão ligados.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | query | string | sim | ID do container. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `userId` | string | ID do dono da conta. |
| `containerId` | string | ID do container. |
| `name` | string | Nome do container. |
| `status` | string | Status do container. |
| `identifier` | string | Identificador do container. |
| `container` | string | Chave de configuração do GTM (Container Config) em uso. |
| `headerEnable` | boolean | Se o sGTM Preview Config está ligado. |
| `headerToken` | string | Token de preview em uso, quando ligado. |
| `databaseEnabled` | boolean | Se o Wascer DB está ligado. |
| `gtmCacheEnabled` | boolean | Se o cache do GTM está ligado. |
| `googleSigned` | boolean | Se o container está conectado a uma conta Google. |
| `googleEmail` | string | E-mail da conta Google conectada. `null` sem conexão. |
| `gtmVersion` | string | Versão do GTM em uso. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Container não existe ou é de outra conta. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/info?containerId=$CONTAINER_ID" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Criar container

`POST /createContainer` · Escrita (`write`) · chave de conta ou de agência

Cria um container com os recursos do plano da conta. O `identifier` é gerado pela Wascer e forma o endereço padrão.

- A conta precisa de um plano ativo.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `name` | string | sim | Nome do container. Até 255 caracteres. |
| `config` | string | sim | Chave de configuração do container server no GTM (Container Config), em Base64, como o GTM mostra. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `containerId` | string | ID do container criado. |
| `userId` | string | ID do dono da conta. |
| `name` | string | Nome do container. |
| `status` | string | Status inicial. |
| `identifier` | string | Identificador gerado. |
| `resources` | object | Recursos alocados pelo plano. |
| `resources.cpu` | number | CPU, em núcleos. |
| `resources.memory` | number | Memória, em MB. |
| `resources.totalCapacity` | object | Capacidade total do plano. |
| `resources.totalCapacity.cpu` | number | CPU total, em núcleos. |
| `resources.totalCapacity.memory` | number | Memória total, em MB. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Configuração inválida ou conta sem plano ativo. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/createContainer" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Loja principal",
    "config": "aWQ9R1RNLUFCQzEyMzQmZW52PTEmYXV0aD1BYkNkRWZHaElqS2xNbk9wUXJTdFV2"
  }'
```

### Trocar a configuração do container

`PUT /containers/{containerId}` · Escrita (`write`) · chave de conta ou de agência

Troca a chave de configuração do GTM (Container Config) de um container que já existe, sem criar outro. Nome, identificador e endereço não mudam. A troca entra numa fila e chega ao container em instantes.

- O `config` vai no primeiro nível do corpo, ao lado de `resourceType`.
- O container precisa estar ativo.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `resourceType` | string | sim | Use `secret` para trocar a chave de configuração. |
| `config` | string | sim | Nova chave de configuração do container server no GTM (Container Config), em Base64. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `success` | boolean | Se a troca foi aceita. |
| `message` | string | Mensagem sobre o resultado. |
| `data` | object | O container alterado. |
| `data.containerId` | string (uuid) | ID do container. |
| `data.name` | string | Nome do container. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Falta o `config`, o tipo é inválido ou o container não está ativo. |

**Exemplo**

```bash
curl -s -X PUT "https://waster.sourei.com.br/containers/$CONTAINER_ID" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{
    "resourceType": "secret",
    "config": "aWQ9R1RNLUFCQzEyMzQmZW52PTEmYXV0aD1BYkNkRWZHaElqS2xNbk9wUXJTdFV2"
  }'
```

### Atualizar a versão do GTM

`POST /containers/{containerId}/update-gtm` · Escrita (`write`) · chave de conta ou de agência

Atualiza o container para a versão estável mais recente do GTM server-side, sem tirar o container do ar.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `message` | string | Mensagem sobre o resultado. |
| `version` | string | Versão do GTM depois da atualização. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Container inativo ou já na versão mais recente. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/containers/$CONTAINER_ID/update-gtm" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Excluir container

`DELETE /delete/{containerId}` · Escrita (`write`) · chave de conta ou de agência

Exclui o container de vez, junto com os domínios próprios dele. Não tem como desfazer: o tráfego do site para de chegar ao sGTM na hora.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `success` | boolean | Se a operação deu certo. |
| `message` | string | Mensagem sobre o resultado. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Sem permissão para excluir este container. |

**Exemplo**

```bash
curl -s -X DELETE "https://waster.sourei.com.br/delete/$CONTAINER_ID" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

## Métricas e uso

Requisições recebidas pelos containers e quanto do limite do mês já foi usado. Os dias são contados em UTC.

### Requisições por dia

`GET /requests/daily` · Leitura (`read`) · chave de conta ou de agência

Traz as requisições por dia da conta e de cada container, até o último dia já coletado (normalmente ontem, em UTC).

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `days` | query | integer | não | Tamanho do período, de 7 a 90 dias. Padrão 30. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `from` | string | Primeiro dia do período, `AAAA-MM-DD`. |
| `to` | string | Último dia do período, incluído. |
| `days` | integer | Quantos dias. |
| `total` | number | Soma da conta no período, com containers já excluídos. |
| `daily` | number[] | Um valor por dia, do mais antigo ao mais novo. |
| `containers` | object[] | Só containers com requisições registradas no período. |
| `containers[].containerId` | string | ID do container. |
| `containers[].total` | number | Soma do container no período. |
| `containers[].daily` | number[] | Um valor por dia, do mais antigo ao mais novo. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` | `invalid_days` | `days` não é um inteiro de 7 a 90. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/requests/daily?days=30" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Requisições dos últimos 30 dias

`GET /metrics/requests/last-30-days` · Leitura (`read`) · chave de conta ou de agência

Traz o total de requisições de um container nos últimos 30 dias, até ontem.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | query | string (uuid) | sim | ID do container. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `lastThirtyDaysUsage` | number | Total de requisições. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Pedido inválido, ou container não existe ou é de outra conta. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/metrics/requests/last-30-days?containerId=$CONTAINER_ID" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Requisições ao longo do tempo

`GET /metrics` · Leitura (`read`) · chave de conta ou de agência

Traz a série de requisições de um container: por hora em `24h`, por dia nos outros períodos.

- Em `custom`, o instante de cada ponto é o fim do dia contado: meia-noite UTC do dia seguinte.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | query | string (uuid) | sim | ID do container. |
| `resource` | query | string | sim | Use `requests`. |
| `timeRange` | query | string | sim | Valores: `24h`, `7d`, `30d`, `custom`. |
| `startDate` | query | string | não | Obrigatório em `custom`. `AAAA-MM-DD`, a partir de `2025-11-01`. |
| `endDate` | query | string | não | Obrigatório em `custom`. `AAAA-MM-DD`, antes de hoje. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `value` | object | O resultado. |
| `value.status` | string | `success`. |
| `value.data` | object | Os dados. |
| `value.data.resultType` | string | `matrix`. |
| `value.data.result` | object[] | Uma série só. |
| `value.data.result[].metric` | object | Vazio. |
| `value.data.result[].values` | array[] | Pontos `[instante, requisições]`: o instante em segundos desde 1970 e o total como texto. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Pedido inválido, ou container não existe ou é de outra conta. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/metrics?containerId=$CONTAINER_ID&resource=requests&timeRange=7d" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Requisições por host

`GET /metrics/requests/by-host` · Leitura (`read`) · chave de conta ou de agência

Traz as requisições de cada domínio do container, com o total do período anterior para comparar.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | query | string (uuid) | sim | ID do container. |
| `from` | query | string | sim | Início. Data `AAAA-MM-DD` (UTC) ou instante ISO 8601. |
| `to` | query | string | sim | Fim, no mesmo formato. Com datas, o dia entra na conta e o período vai até 31 dias. Com instantes, são exatamente 24 horas. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `from` | string | Início pedido. |
| `to` | string | Fim pedido. |
| `generatedAt` | string (date-time) | De quando são os números. |
| `hosts` | object[] | Os domínios do container. |
| `hosts[].host` | string | Domínio. |
| `hosts[].kind` | string | `wascer` (endereço padrão) ou `custom` (domínio próprio). |
| `hosts[].status` | object | Situação do domínio próprio; pode vir `null`. |
| `hosts[].status.enabled` | boolean | Se está ligado. |
| `hosts[].status.verificationStatus` | string | Verificação do DNS. |
| `hosts[].status.sslStatus` | string | Situação do SSL. |
| `hosts[].daily` | object[] | Requisições por dia. Vem vazio quando o período é de 24 horas. |
| `hosts[].daily[].date` | string | Dia, `AAAA-MM-DD`. |
| `hosts[].daily[].requests` | number | Requisições no dia. |
| `hosts[].total` | number | Total do domínio no período. |
| `total` | number | Total do container no período. |
| `previousTotal` | number | Total do período anterior de mesma duração. `null` sem dados. |
| `missingDays` | string[] | Dias sem dados. Não conte como zero. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Período inválido, ou container não existe ou é de outra conta. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/metrics/requests/by-host?containerId=$CONTAINER_ID&from=2026-12-01&to=2026-12-14" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Detalhes das requisições

`GET /metrics/requests/volume` · Leitura (`read`) · chave de conta ou de agência

Traz de onde vêm as requisições do container: país, site de origem, aparelho, caminho e outros recortes.

- Cada lista vem com os 15 maiores, por número de requisições.
- `topClientIps` e `topUserAgents` são dados de visitantes: trate como dados pessoais.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | query | string (uuid) | sim | ID do container. |
| `timeRange` | query | string | sim | Valores: `12h`, `24h`, `7d`, `14d`, `30d`. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `timeRange` | string | Período pedido. |
| `topReferers` | object[] | Páginas de origem. Cada item traz `referer` e `requests`. |
| `topPaths` | object[] | Caminhos. Cada item traz `path` e `requests`. |
| `topHosts` | object[] | Domínios. Cada item traz `host` e `requests`. |
| `topBrowsers` | object[] | Navegadores. Cada item traz `browser` e `requests`. |
| `topOperatingSystems` | object[] | Sistemas operacionais. Cada item traz `operatingSystem` e `requests`. |
| `topDeviceTypes` | object[] | Tipos de aparelho. Cada item traz `deviceType` e `requests`. |
| `topAsns` | object[] | Redes (ASN), com `description`. Cada item traz `asn` e `requests`. |
| `topUserAgents` | object[] | User agents. Cada item traz `userAgent` e `requests`. |
| `topColoCodes` | object[] | Data centers da Cloudflare. Cada item traz `coloCode` e `requests`. |
| `topStatusCodes` | object[] | Status HTTP. Cada item traz `statusCode` e `requests`. |
| `topClientIps` | object[] | IPs dos visitantes. Cada item traz `clientIp` e `requests`. |
| `topHttpVersions` | object[] | Versões do HTTP. Cada item traz `httpVersion` e `requests`. |
| `topCacheStatuses` | object[] | Resultados de cache. Cada item traz `cacheStatus` e `requests`. |
| `topXRequestedWith` | object[] | Valores do header `X-Requested-With`. Cada item traz `xRequestedWith` e `requests`. |
| `topCountries` | object[] | Países. Cada item traz `country` e `requests`. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Pedido inválido, ou container não existe ou é de outra conta. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/metrics/requests/volume?containerId=$CONTAINER_ID&timeRange=7d" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Uso da conta no mês

`GET /usage-analytics` · Leitura (`read`) · chave de conta ou de agência

Traz o total de requisições da conta no mês, a projeção e a divisão por container.

- Mês sem dados responde `200` com `message` e `data` vazio.
- Com `containerId`, os dados do container vêm em `containerData` ou em `container`, no lugar de `containers`.
- No mês corrente podem vir também `plan`, `alerts`, `trends` e `thresholds`.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `month` | query | string | não | Mês, `AAAA-MM`. Padrão: o mês corrente. |
| `containerId` | query | string | não | Traz também os dados de um container. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `month` | string | Mês consultado. |
| `totalRequests` | number | Requisições no mês. |
| `projectedUsage` | number | Projeção para o fim do mês. |
| `projectedLimitDate` | string (date-time) | Quando o limite deve ser atingido, se houver previsão. |
| `lastDayRequests` | number | Requisições do último dia coletado. |
| `growthRate` | number | Crescimento diário, em %. |
| `percentageOfLimit` | number | Quanto do limite já foi usado, em %. |
| `containers` | object | Uso por container; a chave é o `containerId`. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | `month` fora do formato, ou container sem dados no mês. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/usage-analytics?month=2026-12" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Percentual do limite usado

`GET /usage-warning/requests` · Leitura (`read`) · chave de conta ou de agência

Traz quanto do limite mensal de requisições a conta já usou.

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `monthlyRequestsUsagePercentage` | number | Percentual usado no mês. Pode passar de 100. `0` quando a conta não tem limite. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Conta sem plano. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/usage-warning/requests" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

## Domínios próprios

Cada container aceita vários domínios próprios (Multi-Domain), como `gtm.sualoja.com.br`, cada um com SSL automático. Aponte o DNS antes de adicionar e acompanhe o status até o domínio ficar ativo. Configuração de DNS por provedor na [central de ajuda](https://wascer.com/br/helpdesk/configuracao-de-dns).

### Adicionar domínio

`POST /containers/{containerId}/custom-domains` · Escrita (`write`) · chave de conta ou de agência

Adiciona um domínio próprio ao container. O certificado SSL é emitido sozinho; acompanhe em "Ver status do domínio".

- Aponte o DNS do domínio antes de adicionar.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `hostname` | string | sim | Domínio completo, em minúsculas, como `gtm.sualoja.com.br`. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | ID do domínio, usado nas rotas de status e remoção. |
| `containerId` | string | ID do container. |
| `hostname` | string | Domínio. |
| `enabled` | boolean | Se o domínio está habilitado. |
| `sslStatus` | string | Situação do certificado SSL. Valores: `pending`, `active`, `failed`. |
| `verificationStatus` | string | Situação da verificação do DNS. Valores: `pending`, `verified`, `failed`. |
| `cloudflareId` | string | ID do domínio no provedor de borda da Wascer. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Domínio inválido ou já cadastrado. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/containers/$CONTAINER_ID/custom-domains" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"hostname":"gtm.sualoja.com.br"}'
```

### Listar domínios

`GET /containers/{containerId}/custom-domains` · Leitura (`read`) · chave de conta ou de agência

Lista os domínios próprios do container, com a situação do SSL e da verificação.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `containerId` | string | ID do container. |
| `domains` | object[] | Os domínios. |
| `domains[].id` | string | ID do domínio. |
| `domains[].hostname` | string | Domínio. |
| `domains[].sslStatus` | string | Situação do certificado SSL. |
| `domains[].verificationStatus` | string | Situação da verificação do DNS. |
| `domains[].isActive` | boolean | Se o domínio já está no ar. |
| `domains[].isPending` | boolean | Se o SSL ou a verificação ainda estão em andamento. |
| `domains[].hasFailed` | boolean | Se o SSL ou a verificação falharam. |
| `total` | number | Quantos domínios. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/containers/$CONTAINER_ID/custom-domains" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Ver status do domínio

`GET /custom-domains/{id}/status` · Leitura (`read`) · chave de conta ou de agência

Mostra o andamento do SSL e da verificação de um domínio. Consulte de tempos em tempos até `isActive` ficar `true`.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string | sim | ID do domínio (o `id` devolvido ao adicionar ou na listagem). |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | ID do domínio. |
| `hostname` | string | Domínio. |
| `sslStatus` | string | Situação do certificado SSL. Valores: `pending`, `active`, `failed`. |
| `verificationStatus` | string | Situação da verificação do DNS. Valores: `pending`, `verified`, `failed`. |
| `isActive` | boolean | Se o domínio já está no ar. |
| `isPending` | boolean | Se o SSL ou a verificação ainda estão em andamento. |
| `hasFailed` | boolean | Se o SSL ou a verificação falharam. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/custom-domains/$DOMAIN_ID/status" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Remover domínio

`DELETE /custom-domains/{id}` · Escrita (`write`) · chave de conta ou de agência

Tira o domínio do container. O tráfego por esse domínio para de chegar ao sGTM.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string | sim | ID do domínio. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `success` | boolean | Se a operação deu certo. |
| `message` | string | Mensagem sobre o resultado. |

**Exemplo**

```bash
curl -s -X DELETE "https://waster.sourei.com.br/custom-domains/$DOMAIN_ID" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

## WasLoader e Cookie Shield

O WasLoader serve o script do GTM pelo seu próprio domínio, como recurso first-party. Assim, bloqueadores de anúncio e navegadores com proteção de privacidade não o cortam, e o carregamento fica mais leve.

Com o Cookie Shield ligado no WasLoader, a Wascer guarda os identificadores num cookie mestre no servidor e recupera os cookies que o Safari (ITP), o iOS e os bloqueadores apagam ou encurtam.

Criar ou editar o WasLoader gera os scripts e publica a mudança em seguida. A leitura também mostra o estado dos boosters do container.

### Ver o WasLoader

`GET /containers/{containerId}/custom-loader` · Leitura (`read`) · chave de conta ou de agência

Mostra a configuração do WasLoader do container e o estado dos boosters.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (uuid) | ID da configuração. |
| `containerId` | string (uuid) | ID do container. |
| `customDomain` | string | Domínio que serve o script. |
| `webGtmId` | string | ID do container web do GTM. |
| `enhancedAdBlocker` | boolean | Proteção reforçada contra bloqueadores. |
| `sameOriginPath` | string | Caminho same-origin, quando usado. |
| `generateWithCookieKeeper` | boolean | Se o Cookie Shield está ligado. |
| `cookieName` | string | Nome do cookie mestre. |
| `cookiesKeeperLabels` | string[] | Cookies guardados pelo Cookie Shield. |
| `userIdEnabled` | boolean | Estado do User ID. |
| `geoHeadersEnabled` | boolean | Estado do Geo Location. |
| `deviceHeadersEnabled` | boolean | Estado dos Device headers. |
| `clickIdRestorerEnabled` | boolean | Estado do Click ID Restorer. |
| `clickIdRestorerGclidParam` | string | Parâmetro reserva do Google Ads. Pode vir `null`. |
| `clickIdRestorerMsclkidParam` | string | Parâmetro reserva do Microsoft Ads. Pode vir `null`. |
| `status` | string | Situação da publicação do WasLoader. |
| `containerIdentifier` | string | Identificador do container. |
| `xorKey` | string | Chave usada para codificar o script com a proteção reforçada. |
| `createdAt` | string (date-time) | Quando foi criado. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | O container ainda não tem WasLoader. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/containers/$CONTAINER_ID/custom-loader" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Criar o WasLoader

`POST /containers/{containerId}/custom-loader` · Escrita (`write`) · chave de conta ou de agência

Cria o WasLoader do container, gera os scripts e publica.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `customDomain` | string | sim | Domínio próprio do container que vai servir o script, como `gtm.sualoja.com.br`. |
| `webGtmId` | string | sim | ID do container web do GTM, no formato `GTM-XXXXXXX`. |
| `enhancedAdBlocker` | boolean | não | Proteção reforçada contra bloqueadores. Padrão `false`. |
| `sameOriginPath` | string | não | Caminho no próprio site para servir pelo mesmo domínio (same-origin), como `/metrics`. Começa com `/`. Pede a configuração de same-origin no seu servidor. |
| `generateWithCookieKeeper` | boolean | não | Gera o loader com o Cookie Shield. Padrão `false`. |
| `cookieName` | string | não | Nome do cookie mestre do Cookie Shield: letras, números, `_`, `-` e `.`, até 100 caracteres. |
| `cookiesKeeperLabels` | string[] | não | Cookies que o Cookie Shield guarda e recupera, como `_ga`, `_fbp` ou `_gcl_*` (aceita `*`). Até 50. |
| `userIdEnabled` | boolean | não | Liga o User ID junto. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (uuid) | ID da configuração. |
| `containerId` | string (uuid) | ID do container. |
| `customDomain` | string | Domínio que serve o script. |
| `webGtmId` | string | ID do container web do GTM. |
| `enhancedAdBlocker` | boolean | Proteção reforçada contra bloqueadores. |
| `sameOriginPath` | string | Caminho same-origin, quando usado. |
| `generateWithCookieKeeper` | boolean | Se o Cookie Shield está ligado. |
| `cookieName` | string | Nome do cookie mestre. |
| `cookiesKeeperLabels` | string[] | Cookies guardados pelo Cookie Shield. |
| `userIdEnabled` | boolean | Estado do User ID. |
| `geoHeadersEnabled` | boolean | Estado do Geo Location. |
| `deviceHeadersEnabled` | boolean | Estado dos Device headers. |
| `clickIdRestorerEnabled` | boolean | Estado do Click ID Restorer. |
| `clickIdRestorerGclidParam` | string | Parâmetro reserva do Google Ads. Pode vir `null`. |
| `clickIdRestorerMsclkidParam` | string | Parâmetro reserva do Microsoft Ads. Pode vir `null`. |
| `status` | string | Situação da publicação do WasLoader. |
| `containerIdentifier` | string | Identificador do container. |
| `xorKey` | string | Chave usada para codificar o script com a proteção reforçada. |
| `createdAt` | string (date-time) | Quando foi criado. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Campo inválido (a mensagem diz qual) ou o container já tem WasLoader. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/containers/$CONTAINER_ID/custom-loader" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{
    "customDomain": "gtm.sualoja.com.br",
    "webGtmId": "GTM-ABC1234",
    "enhancedAdBlocker": true,
    "generateWithCookieKeeper": true,
    "cookieName": "wascer_ck",
    "cookiesKeeperLabels": [
      "_ga",
      "_fbp",
      "_gcl_*"
    ]
  }'
```

### Editar o WasLoader

`PUT /containers/{containerId}/custom-loader` · Escrita (`write`) · chave de conta ou de agência

Troca a configuração do WasLoader, gera os scripts de novo e publica.

- Mande a configuração inteira: `enhancedAdBlocker` e `generateWithCookieKeeper` que ficarem de fora voltam para `false`.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `customDomain` | string | sim | Domínio próprio do container que vai servir o script, como `gtm.sualoja.com.br`. |
| `webGtmId` | string | sim | ID do container web do GTM, no formato `GTM-XXXXXXX`. |
| `enhancedAdBlocker` | boolean | não | Proteção reforçada contra bloqueadores. Padrão `false`. |
| `sameOriginPath` | string | não | Caminho no próprio site para servir pelo mesmo domínio (same-origin), como `/metrics`. Começa com `/`. Pede a configuração de same-origin no seu servidor. |
| `generateWithCookieKeeper` | boolean | não | Gera o loader com o Cookie Shield. Padrão `false`. |
| `cookieName` | string | não | Nome do cookie mestre do Cookie Shield: letras, números, `_`, `-` e `.`, até 100 caracteres. |
| `cookiesKeeperLabels` | string[] | não | Cookies que o Cookie Shield guarda e recupera, como `_ga`, `_fbp` ou `_gcl_*` (aceita `*`). Até 50. |
| `userIdEnabled` | boolean | não | Liga o User ID junto. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (uuid) | ID da configuração. |
| `containerId` | string (uuid) | ID do container. |
| `customDomain` | string | Domínio que serve o script. |
| `webGtmId` | string | ID do container web do GTM. |
| `enhancedAdBlocker` | boolean | Proteção reforçada contra bloqueadores. |
| `sameOriginPath` | string | Caminho same-origin, quando usado. |
| `generateWithCookieKeeper` | boolean | Se o Cookie Shield está ligado. |
| `cookieName` | string | Nome do cookie mestre. |
| `cookiesKeeperLabels` | string[] | Cookies guardados pelo Cookie Shield. |
| `userIdEnabled` | boolean | Estado do User ID. |
| `geoHeadersEnabled` | boolean | Estado do Geo Location. |
| `deviceHeadersEnabled` | boolean | Estado dos Device headers. |
| `clickIdRestorerEnabled` | boolean | Estado do Click ID Restorer. |
| `clickIdRestorerGclidParam` | string | Parâmetro reserva do Google Ads. Pode vir `null`. |
| `clickIdRestorerMsclkidParam` | string | Parâmetro reserva do Microsoft Ads. Pode vir `null`. |
| `status` | string | Situação da publicação do WasLoader. |
| `containerIdentifier` | string | Identificador do container. |
| `xorKey` | string | Chave usada para codificar o script com a proteção reforçada. |
| `createdAt` | string (date-time) | Quando foi criado. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Campo inválido ou o container ainda não tem WasLoader. |

**Exemplo**

```bash
curl -s -X PUT "https://waster.sourei.com.br/containers/$CONTAINER_ID/custom-loader" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{
    "customDomain": "gtm.sualoja.com.br",
    "webGtmId": "GTM-ABC1234",
    "enhancedAdBlocker": true,
    "generateWithCookieKeeper": false
  }'
```

## Boosters

Recursos extras do proxy que fica na frente do seu sGTM. Cada rota liga ou desliga um booster e devolve o estado novo. A mudança chega ao container em poucos segundos.

### Event Delay

`PATCH /containers/{containerId}/request-delay` · Escrita (`write`) · chave de conta ou de agência

Segura os eventos enviados para `/waster/delay/{minutos}/...` no seu domínio e entrega ao sGTM depois do intervalo, de 1 a 1.500 minutos. Serve, por exemplo, para mandar a compra às plataformas só depois de o pagamento ser confirmado.

- Só nos planos Business e Enterprise. Nos outros, a resposta é `403`.
- Precisa do WasLoader criado antes.
- Desligado, o que já estava na fila ainda é entregue, e os eventos novos recebem `503`.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `enabled` | boolean | sim | `true` liga, `false` desliga. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `success` | boolean | Se a operação deu certo. |
| `message` | string | Mensagem sobre o resultado. |
| `containerId` | string | ID do container. |
| `requestDelay` | boolean | Estado do Event Delay depois da mudança. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Corpo inválido ou o container ainda não tem WasLoader. |
| `403` |  | O plano do container não inclui o Event Delay. |

**Exemplo**

```bash
curl -s -X PATCH "https://waster.sourei.com.br/containers/$CONTAINER_ID/request-delay" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"enabled":true}'
```

### User ID

`PATCH /containers/{containerId}/user-id` · Escrita (`write`) · chave de conta ou de agência

Grava no seu domínio o cookie first-party `x-wascer-user-id`, calculado no servidor a partir da própria requisição (IP, User-Agent, TLS e domínio). Ajuda a reconhecer o visitante mesmo quando os cookies do navegador foram apagados. Não depende do WasLoader.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `enabled` | boolean | sim | `true` liga, `false` desliga. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `success` | boolean | Se a operação deu certo. |
| `message` | string | Mensagem sobre o resultado. |
| `containerId` | string | ID do container. |
| `userIdEnabled` | boolean | Estado do User ID depois da mudança. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Corpo inválido ou container ainda não publicado. |

**Exemplo**

```bash
curl -s -X PATCH "https://waster.sourei.com.br/containers/$CONTAINER_ID/user-id" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"enabled":true}'
```

### Geo Location

`PATCH /containers/{containerId}/geo-headers` · Escrita (`write`) · chave de conta ou de agência

Repassa ao sGTM, em cada requisição, a localização do visitante (país, região, cidade, CEP e IP) nos headers `X-GEO-*`. Headers `X-GEO-*` vindos do navegador são sempre descartados.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `enabled` | boolean | sim | `true` liga, `false` desliga. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `success` | boolean | Se a operação deu certo. |
| `message` | string | Mensagem sobre o resultado. |
| `containerId` | string | ID do container. |
| `geoHeadersEnabled` | boolean | Estado do Geo Location depois da mudança. |

**Exemplo**

```bash
curl -s -X PATCH "https://waster.sourei.com.br/containers/$CONTAINER_ID/geo-headers" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"enabled":true}'
```

### Device headers

`PATCH /containers/{containerId}/device-headers` · Escrita (`write`) · chave de conta ou de agência

Repassa ao sGTM o aparelho do visitante nos headers `X-DEVICE-*` (tipo, fabricante, modelo, sistema e versão, navegador e versão), lidos dos Client Hints ou, sem eles, do User-Agent. Headers `X-DEVICE-*` vindos do navegador são sempre descartados.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `enabled` | boolean | sim | `true` liga, `false` desliga. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `success` | boolean | Se a operação deu certo. |
| `message` | string | Mensagem sobre o resultado. |
| `containerId` | string | ID do container. |
| `deviceHeadersEnabled` | boolean | Estado dos Device headers depois da mudança. |

**Exemplo**

```bash
curl -s -X PATCH "https://waster.sourei.com.br/containers/$CONTAINER_ID/device-headers" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"enabled":true}'
```

### Click ID Restorer

`PATCH /containers/{containerId}/click-id-restorer` · Escrita (`write`) · chave de conta ou de agência

O Safari (ITP) e os bloqueadores tiram o `gclid` e o `msclkid` da URL. Com o Click ID Restorer, você duplica o ID num parâmetro reserva com nome seu (no sufixo da URL final do anúncio, como `qwerty={gclid}`) e a Wascer devolve o parâmetro original antes de o evento chegar ao sGTM.

- Nome do parâmetro: letras, números, `_`, `.` e `-`, até 64 caracteres. Não pode ser um parâmetro nativo (`gclid`, `msclkid`, `wbraid`, `gbraid`, `dclid`, `fbclid`) nem `dl`, e os dois nomes precisam ser diferentes.
- Para ligar, informe pelo menos um nome.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `enabled` | boolean | sim | `true` liga, `false` desliga. |
| `gclidParam` | string | não | NOME do parâmetro reserva do Google Ads (como `qwerty`), não o gclid. Vazio ou `null` desliga o Google; sem o campo, fica o nome salvo. |
| `msclkidParam` | string | não | NOME do parâmetro reserva do Microsoft Ads (como `adbackup`). Mesmas regras do `gclidParam`. Aceita `null`. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `success` | boolean | Se a operação deu certo. |
| `message` | string | Mensagem sobre o resultado. |
| `containerId` | string | ID do container. |
| `clickIdRestorerEnabled` | boolean | Estado do Click ID Restorer depois da mudança. |
| `clickIdRestorerGclidParam` | string | Nome salvo para o Google Ads. `null` = Google desligado. |
| `clickIdRestorerMsclkidParam` | string | Nome salvo para o Microsoft Ads. `null` = Microsoft desligado. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Corpo ou nome de parâmetro inválido. |

**Exemplo**

```bash
curl -s -X PATCH "https://waster.sourei.com.br/containers/$CONTAINER_ID/click-id-restorer" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"enabled":true,"gclidParam":"qwerty","msclkidParam":"adbackup"}'
```

## sGTM Preview Config

Liga o modo Preview do GTM server-side no tráfego real: as requisições aparecem no debugger do GTM enquanto continuam sendo processadas normalmente. Gere o token no modo Preview do seu container server no GTM e desligue quando terminar.

### Ligar o preview

`POST /containers/{containerId}/sidecar-proxy/enable` · Escrita (`write`) · chave de conta ou de agência

Liga o sGTM Preview Config com o token de preview do GTM.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `previewToken` | string | sim | Token copiado do modo Preview do container server no GTM. Pelo menos 16 caracteres. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `success` | boolean | Se a operação deu certo. |
| `message` | string | Mensagem sobre o resultado. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Token inválido ou container inativo. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/containers/$CONTAINER_ID/sidecar-proxy/enable" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d "{\"previewToken\":\"$PREVIEW_TOKEN\"}"
```

### Desligar o preview

`POST /containers/{containerId}/sidecar-proxy/disable` · Escrita (`write`) · chave de conta ou de agência

Desliga o sGTM Preview Config e descarta o token.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `success` | boolean | Se a operação deu certo. |
| `message` | string | Mensagem sobre o resultado. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/containers/$CONTAINER_ID/sidecar-proxy/disable" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Ver o status do preview

`GET /containers/{containerId}/sidecar-proxy/status` · Leitura (`read`) · chave de conta ou de agência

Mostra se o sGTM Preview Config está ligado.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `enabled` | boolean | Se o preview está ligado. |
| `hasPreviewToken` | boolean | Se há um token de preview salvo. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/containers/$CONTAINER_ID/sidecar-proxy/status" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

## Cache do GTM

Guarda na borda os scripts do GTM servidos pelos domínios próprios do container, para carregar mais rápido. Depois de publicar uma versão nova no GTM, limpe o cache para a mudança aparecer na hora.

### Ligar o cache do GTM

`POST /gtm-cache/{id}/enable` · Escrita (`write`) · chave de conta ou de agência

Liga o cache do GTM em todos os domínios próprios ativos do container.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string | sim | ID do container. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `containerId` | string | ID do container. |
| `domainsAdded` | string[] | Domínios que entraram no cache. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Container inativo ou cache já ligado. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/gtm-cache/$CONTAINER_ID/enable" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Desligar o cache do GTM

`POST /gtm-cache/{id}/disable` · Escrita (`write`) · chave de conta ou de agência

Desliga o cache do GTM nos domínios do container.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string | sim | ID do container. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `containerId` | string | ID do container. |
| `domainsRemoved` | string[] | Domínios que saíram do cache. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Container inativo ou cache já desligado. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/gtm-cache/$CONTAINER_ID/disable" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Limpar o cache do GTM

`POST /gtm-cache/{id}/purge` · Escrita (`write`) · chave de conta ou de agência

Apaga o que está em cache nos domínios do container. Use depois de publicar uma versão nova no GTM.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string | sim | ID do container. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `success` | boolean | Se a operação deu certo. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Container inativo ou cache desligado. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/gtm-cache/$CONTAINER_ID/purge" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

## Logs do sistema

Mostram o que chegou ao container (`input`) e o que as tags Wascer enviaram às plataformas, com a resposta delas (`output`). Ligue a coleta e espere até 5 minutos para os primeiros logs.

Cada log fica guardado pelo número de dias do plano (`retention_days`) e some depois de `expires_at`. Desligar a coleta para as gravações novas; o que já foi gravado continua até vencer.

Formato: a configuração, os tipos de evento e o detalhe vêm em `{ "data": ... }`. A lista e os relacionados vêm em `{ "data": [...], "pagination": { "has_more", "next_cursor" } }`. Erros vêm em `{ "code", "message" }`.

Datas em `from` e `to`: `AAAA-MM-DDTHH:MM`, com segundos e milissegundos opcionais. Com `Z` ou `+HH:MM` no fim, vale esse fuso. Sem fuso, vale o `time_zone` (padrão `UTC`). Horário que não existe ou que se repete na troca de horário de verão é recusado.

### Ver a coleta de logs

`GET /containers/{containerId}/tracking-logs/config` · Leitura (`read`) · chave de conta ou de agência

Mostra se a coleta está ligada e por quantos dias os logs ficam guardados.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `data` | object | Configuração da coleta. |
| `data.enabled` | boolean | Se a coleta está ligada. |
| `data.retention_days` | integer | Dias que cada log fica guardado, conforme o plano. Valores: `3`, `5`, `7`, `8`, `10`. |
| `data.can_manage` | boolean | Se quem chamou pode ligar ou desligar a coleta. Com chave de API, `true`. |
| `data.activation_delay_seconds` | integer | Tempo para uma mudança chegar ao container: 300 segundos. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `404` | `TRACKING_LOGS_NOT_FOUND` | Container não existe ou é de outra conta. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/containers/$CONTAINER_ID/tracking-logs/config" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Ligar ou desligar a coleta de logs

`PATCH /containers/{containerId}/tracking-logs/config` · Escrita (`write`) · chave de conta ou de agência

Liga ou desliga a coleta. A mudança chega ao container em até 5 minutos.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `enabled` | boolean | sim | `true` liga, `false` desliga. O corpo só pode ter este campo. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `data` | object | Configuração da coleta. |
| `data.enabled` | boolean | Se a coleta está ligada. |
| `data.retention_days` | integer | Dias que cada log fica guardado, conforme o plano. Valores: `3`, `5`, `7`, `8`, `10`. |
| `data.can_manage` | boolean | Se quem chamou pode ligar ou desligar a coleta. Com chave de API, `true`. |
| `data.activation_delay_seconds` | integer | Tempo para uma mudança chegar ao container: 300 segundos. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` | `TRACKING_LOGS_INVALID_QUERY` | O corpo não é exatamente `{"enabled": true}` ou `{"enabled": false}`. |
| `404` | `TRACKING_LOGS_NOT_FOUND` | Container não existe ou é de outra conta. |

**Exemplo**

```bash
curl -s -X PATCH "https://waster.sourei.com.br/containers/$CONTAINER_ID/tracking-logs/config" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"enabled":true}'
```

### Listar logs

`GET /containers/{containerId}/tracking-logs` · Leitura (`read`) · chave de conta ou de agência

Lista os logs de um período, do mais recente para o mais antigo, com filtros e paginação por cursor. Os corpos da requisição e da resposta vêm só no detalhe.

- A janela entre `from` e `to` vai até 10 dias.
- Parâmetro fora desta lista devolve `400`.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |
| `from` | query | string | sim | Início do período. |
| `to` | query | string | sim | Fim do período. Precisa ser depois de `from`. |
| `time_zone` | query | string | não | Fuso IANA, como `America/Sao_Paulo`. Padrão `UTC`. Vale para `from` e `to` sem fuso e para o `ts_local` da resposta. |
| `limit` | query | integer | não | Logs por página, de 1 a 100. Padrão 50. |
| `cursor` | query | string | não | O `next_cursor` da página anterior. Use com os mesmos filtros e período. |
| `event_name` | query | string | não | Filtra pelo nome do evento. |
| `event_type` | query | string | não | Filtra pelo tipo de evento. |
| `platform` | query | string | não | Filtra pela plataforma de destino. |
| `request_path` | query | string | não | Filtra pelo caminho da requisição. |
| `log_type` | query | string | não | `input` (o que chegou) ou `output` (o que as tags enviaram). |
| `trace_id` | query | string (uuid) | não | Filtra pelos logs de uma mesma requisição. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `data` | object[] | Logs da página. |
| `data[].id` | string (uuid) | ID do log. |
| `data[].ts` | string (date-time) | Horário em UTC. |
| `data[].ts_local` | string | O mesmo horário no `time_zone` pedido, com o fuso. |
| `data[].expires_at` | string (date-time) | Quando o log deixa de existir. |
| `data[].container_id` | string (uuid) | ID do container. |
| `data[].trace_id` | string (uuid) | Liga a requisição que chegou ao que as tags enviaram a partir dela. |
| `data[].log_type` | string | `input` (chegou ao container) ou `output` (enviado por uma tag). |
| `data[].event_name` | string | Nome do evento. |
| `data[].event_type` | string | Tipo do evento. |
| `data[].platform` | string | Plataforma de destino, no `output`. |
| `data[].tag_name` | string | Tag que enviou, no `output`. |
| `data[].request_method` | string | Método HTTP da requisição. |
| `data[].request_url` | string | URL da requisição. |
| `data[].request_path` | string | Caminho da requisição. |
| `data[].response_status` | integer | Status HTTP da resposta. |
| `data[].duration_ms` | integer | Duração, em milissegundos. |
| `data[].retention_days` | integer | Dias que o log fica guardado. Valores: `3`, `5`, `7`, `8`, `10`. |
| `pagination` | object | Paginação. |
| `pagination.has_more` | boolean | Se há mais logs. |
| `pagination.next_cursor` | string | Cursor da próxima página. `null` no fim. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` | `TRACKING_LOGS_INVALID_QUERY` | Período, filtro ou `limit` inválido, ou janela acima de 10 dias. |
| `400` | `TRACKING_LOGS_INVALID_CURSOR` | Cursor inválido ou de outra busca. |
| `404` | `TRACKING_LOGS_NOT_FOUND` | Container não existe ou é de outra conta. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/containers/$CONTAINER_ID/tracking-logs?from=2026-12-01T00:00&to=2026-12-01T23:59&time_zone=America/Sao_Paulo&log_type=output&limit=50" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Listar tipos de evento

`GET /containers/{containerId}/tracking-logs/event-types` · Leitura (`read`) · chave de conta ou de agência

Lista os tipos de evento que aparecem nos logs do período, em ordem alfabética. Útil para montar o filtro `event_type`.

- Aceita só `from`, `to` e `time_zone`.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |
| `from` | query | string | sim | Início do período. |
| `to` | query | string | sim | Fim do período, até 10 dias depois de `from`. |
| `time_zone` | query | string | não | Fuso IANA. Padrão `UTC`. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `data` | string[] | Tipos de evento do período. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` | `TRACKING_LOGS_INVALID_QUERY` | Período inválido ou parâmetro a mais. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/containers/$CONTAINER_ID/tracking-logs/event-types?from=2026-12-01T00:00&to=2026-12-01T23:59&time_zone=America/Sao_Paulo" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Ver um log

`GET /containers/{containerId}/tracking-logs/{logId}` · Leitura (`read`) · chave de conta ou de agência

Traz um log inteiro, com os corpos da requisição e da resposta.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |
| `logId` | caminho | string (uuid) | sim | ID do log (o `id` da lista). |
| `time_zone` | query | string | não | Fuso IANA para o `ts_local`. Padrão `UTC`. Único parâmetro aceito. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `data` | object | O log. |
| `data.id` | string (uuid) | ID do log. |
| `data.ts` | string (date-time) | Horário em UTC. |
| `data.ts_local` | string | O mesmo horário no `time_zone` pedido, com o fuso. |
| `data.expires_at` | string (date-time) | Quando o log deixa de existir. |
| `data.container_id` | string (uuid) | ID do container. |
| `data.trace_id` | string (uuid) | Liga a requisição que chegou ao que as tags enviaram a partir dela. |
| `data.log_type` | string | `input` (chegou ao container) ou `output` (enviado por uma tag). |
| `data.event_name` | string | Nome do evento. |
| `data.event_type` | string | Tipo do evento. |
| `data.platform` | string | Plataforma de destino, no `output`. |
| `data.tag_name` | string | Tag que enviou, no `output`. |
| `data.request_method` | string | Método HTTP da requisição. |
| `data.request_url` | string | URL da requisição. |
| `data.request_path` | string | Caminho da requisição. |
| `data.response_status` | integer | Status HTTP da resposta. |
| `data.duration_ms` | integer | Duração, em milissegundos. |
| `data.retention_days` | integer | Dias que o log fica guardado. Valores: `3`, `5`, `7`, `8`, `10`. |
| `data.request_body` | string | Corpo da requisição. |
| `data.response_body` | string | Corpo da resposta. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `404` | `TRACKING_LOGS_NOT_FOUND` | Log não existe, já venceu ou é de outro container. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/containers/$CONTAINER_ID/tracking-logs/$LOG_ID" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Ver logs relacionados

`GET /containers/{containerId}/tracking-logs/{logId}/related` · Leitura (`read`) · chave de conta ou de agência

Traz os outros logs com o mesmo `trace_id`: a requisição que chegou e o que cada tag enviou a partir dela.

- Aceita só `limit`, `cursor` e `time_zone`.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |
| `logId` | caminho | string (uuid) | sim | ID do log de partida. |
| `limit` | query | integer | não | Logs por página, de 1 a 100. Padrão 50. |
| `cursor` | query | string | não | O `next_cursor` da página anterior. |
| `time_zone` | query | string | não | Fuso IANA para o `ts_local`. Padrão `UTC`. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `data` | object[] | Logs da página. |
| `data[].id` | string (uuid) | ID do log. |
| `data[].ts` | string (date-time) | Horário em UTC. |
| `data[].ts_local` | string | O mesmo horário no `time_zone` pedido, com o fuso. |
| `data[].expires_at` | string (date-time) | Quando o log deixa de existir. |
| `data[].container_id` | string (uuid) | ID do container. |
| `data[].trace_id` | string (uuid) | Liga a requisição que chegou ao que as tags enviaram a partir dela. |
| `data[].log_type` | string | `input` (chegou ao container) ou `output` (enviado por uma tag). |
| `data[].event_name` | string | Nome do evento. |
| `data[].event_type` | string | Tipo do evento. |
| `data[].platform` | string | Plataforma de destino, no `output`. |
| `data[].tag_name` | string | Tag que enviou, no `output`. |
| `data[].request_method` | string | Método HTTP da requisição. |
| `data[].request_url` | string | URL da requisição. |
| `data[].request_path` | string | Caminho da requisição. |
| `data[].response_status` | integer | Status HTTP da resposta. |
| `data[].duration_ms` | integer | Duração, em milissegundos. |
| `data[].retention_days` | integer | Dias que o log fica guardado. Valores: `3`, `5`, `7`, `8`, `10`. |
| `pagination` | object | Paginação. |
| `pagination.has_more` | boolean | Se há mais logs. |
| `pagination.next_cursor` | string | Cursor da próxima página. `null` no fim. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `404` | `TRACKING_LOGS_NOT_FOUND` | Log não existe, já venceu ou é de outro container. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/containers/$CONTAINER_ID/tracking-logs/$LOG_ID/related" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

## Wascer DB

Banco de documentos JSON do seu sGTM, por chave e organizado em coleções. Cada documento tem até 500 KB e vale por 90 dias depois de criado. No GTM, os templates Wascer Store Writer e Wascer Store Read gravam e leem.

Estas rotas usam a chave da conta para ligar o banco e ver ou corrigir documentos. Para ler e gravar no dia a dia, de qualquer sistema, use a [Database API](https://wascer.com/docs/guia), com a chave do container (`wc_ctn_`).

### Ligar o Wascer DB

`POST /containers/{containerId}/database/enable` · Escrita (`write`) · chave de conta ou de agência

Liga o Wascer DB no container, como o botão do painel.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container (o `containerId` da listagem). |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `success` | boolean | Se deu certo. |
| `message` | string | Mensagem sobre o resultado. |
| `containerId` | string | ID do container. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Banco já ligado ou container inativo. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/containers/$CONTAINER_ID/database/enable" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Ligar o Wascer DB pelo ID no corpo

`POST /partners/database/activate` · Escrita (`write`) · chave de conta ou de agência

Faz o mesmo que "Ligar o Wascer DB", com o `containerId` no corpo.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `containerId` | string | sim | ID do container. |

**Resposta `200`**: sem dados no corpo; confira só o status.

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Pedido inválido ou container não encontrado. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/partners/database/activate" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d "{\"containerId\":\"$CONTAINER_ID\"}"
```

### Desligar o Wascer DB

`POST /partners/database/deactivate` · Escrita (`write`) · chave de conta ou de agência

Desliga o Wascer DB do container. Antes, exporte o que precisar guardar.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `containerId` | string | sim | ID do container. |

**Resposta `200`**: sem dados no corpo; confira só o status.

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Pedido inválido ou container não encontrado. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/partners/database/deactivate" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d "{\"containerId\":\"$CONTAINER_ID\"}"
```

### Ligar o preview do banco

`POST /partners/database/debug-header/enable` · Escrita (`write`) · chave de conta ou de agência

Liga o header de debug do Wascer DB com um token de preview do GTM, para ver no debugger as leituras e gravações do banco.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `containerId` | string | sim | ID do container. |
| `previewToken` | string | sim | Token copiado do modo Preview do container server no GTM. Pelo menos 16 caracteres. |

**Resposta `200`**: sem dados no corpo; confira só o status.

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Pedido inválido ou container não encontrado. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/partners/database/debug-header/enable" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d "{\"containerId\":\"$CONTAINER_ID\",\"previewToken\":\"$PREVIEW_TOKEN\"}"
```

### Desligar o preview do banco

`POST /partners/database/debug-header/disable` · Escrita (`write`) · chave de conta ou de agência

Desliga o header de debug do Wascer DB.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `containerId` | string | sim | ID do container. |

**Resposta `200`**: sem dados no corpo; confira só o status.

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Pedido inválido ou container não encontrado. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/partners/database/debug-header/disable" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d "{\"containerId\":\"$CONTAINER_ID\"}"
```

### Listar documentos

`GET /partners/database/data` · Leitura (`read`) · chave de conta ou de agência

Lista os documentos de uma coleção, do mais novo para o mais antigo, com busca pela chave e paginação por cursor.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | query | string (uuid) | sim | ID do container. |
| `collection` | query | string | não | Coleção. Padrão `default`. |
| `limit` | query | integer | não | Documentos por página, de 1 a 500. Padrão 50. |
| `cursor` | query | string | não | O `next_cursor` da página anterior. |
| `order` | query | string | não | Ordem pela data de criação. Padrão `DESC`. Valores: `ASC`, `DESC`. |
| `search` | query | string | não | Trecho da chave do documento, sem diferenciar maiúsculas. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `data` | object[] | Documentos da página. |
| `data[].container_id` | string | Identificador do container. |
| `data[].collection_name` | string | Coleção. |
| `data[].document_key` | string | Chave do documento. |
| `data[].data` | object | Conteúdo do documento. |
| `data[].created_at` | string (date-time) | Quando foi criado. |
| `data[].updated_at` | string (date-time) | Última alteração. |
| `pagination` | object | Paginação. |
| `pagination.limit` | integer | Documentos por página. |
| `pagination.has_more` | boolean | Se há mais documentos. |
| `pagination.next_cursor` | string | Cursor da próxima página. `null` no fim. |
| `container` | object | O container consultado. |
| `container.id` | string (uuid) | ID do container. |
| `container.identifier` | string | Identificador do container. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Pedido inválido ou container não encontrado. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/partners/database/data?containerId=$CONTAINER_ID&collection=default&limit=50" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Editar um documento

`PATCH /partners/database/data` · Escrita (`write`) · chave de conta ou de agência

Grava campos num documento que já existe. Os campos enviados entram por cima dos atuais; os outros ficam como estão.

- Não cria documento: chave inexistente devolve erro. Para criar, use a Database API.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `containerId` | string (uuid) | sim | ID do container. |
| `documentKey` | string | sim | Chave do documento. |
| `data` | object | sim | Campos a gravar. |
| `collection` | string | não | Coleção. Padrão `default`. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `message` | string | Mensagem sobre o resultado. |
| `container_id` | string (uuid) | ID do container. |
| `document_key` | string | Chave do documento. |
| `data` | object | Documento inteiro depois da edição. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Pedido inválido, container ou documento não encontrado. |

**Exemplo**

```bash
curl -s -X PATCH "https://waster.sourei.com.br/partners/database/data" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d "{
    \"containerId\": \"$CONTAINER_ID\",
    \"documentKey\": \"cliente-123\",
    \"data\": {
      \"status\": \"pago\"
    }
  }"
```

### Apagar um campo do documento

`DELETE /partners/database/data` · Escrita (`write`) · chave de conta ou de agência

Apaga um campo de um documento e mantém o resto.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `containerId` | string (uuid) | sim | ID do container. |
| `documentKey` | string | sim | Chave do documento. |
| `fieldName` | string | sim | Campo a apagar. |
| `collection` | string | não | Coleção. Padrão `default`. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `message` | string | Mensagem sobre o resultado. |
| `container_id` | string (uuid) | ID do container. |
| `document_key` | string | Chave do documento. |
| `deleted_field` | string | Campo apagado. |
| `data` | object | Documento depois da remoção. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Pedido inválido, ou container, documento ou campo não encontrado. |

**Exemplo**

```bash
curl -s -X DELETE "https://waster.sourei.com.br/partners/database/data" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d "{
    \"containerId\": \"$CONTAINER_ID\",
    \"documentKey\": \"cliente-123\",
    \"fieldName\": \"status\"
  }"
```

### Listar coleções

`GET /database/container/{containerId}/collections` · Leitura (`read`) · chave de conta ou de agência

Lista as coleções do banco do container. A `default` sempre aparece.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string (uuid) | sim | ID do container. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `container_id` | string (uuid) | ID do container. |
| `collections` | object[] | As coleções. |
| `collections[].name` | string | Nome. |
| `collections[].created_at` | string (date-time) | Quando foi criada. |
| `total` | integer | Quantas são. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `404` |  | Container não existe ou é de outra conta. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/database/container/$CONTAINER_ID/collections" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Criar coleção

`POST /database/container/{containerId}/collections` · Escrita (`write`) · chave de conta ou de agência

Cria uma coleção vazia.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string (uuid) | sim | ID do container. |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `name` | string | sim | Nome: letras sem acento, números, `_` e `-`, até 64 caracteres. |

**Resposta `201`**

| Campo | Tipo | Descrição |
|---|---|---|
| `container_id` | string (uuid) | ID do container. |
| `name` | string | Nome da coleção. |
| `message` | string | Mensagem sobre o resultado. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Nome de coleção ausente ou inválido. |
| `404` |  | Container não existe ou é de outra conta. |
| `409` |  | A coleção já existe. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/database/container/$CONTAINER_ID/collections" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"compras\"}"
```

### Mover um documento de coleção

`PATCH /database/container/{containerId}/document/{documentKey}/collection` · Escrita (`write`) · chave de conta ou de agência

Leva um documento para outra coleção, com o mesmo conteúdo.

- Se o destino já tiver um documento com a mesma chave, os dois são mesclados: campo repetido fica com o valor do documento movido.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string (uuid) | sim | ID do container. |
| `documentKey` | caminho | string | sim | Chave do documento, codificada para URL. |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `collection` | string | sim | Coleção de destino. |
| `from_collection` | string | não | Coleção de origem. Padrão `default`. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `message` | string | Mensagem sobre o resultado. |
| `container_id` | string (uuid) | ID do container. |
| `document_key` | string | Chave do documento. |
| `collection` | string | Coleção em que o documento ficou. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Chave do documento inválida, ou nome de coleção ausente ou inválido. |
| `404` |  | Container ou documento não encontrado. |

**Exemplo**

```bash
curl -s -X PATCH "https://waster.sourei.com.br/database/container/$CONTAINER_ID/document/pedido-123/collection" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d "{\"collection\":\"arquivo\",\"from_collection\":\"compras\"}"
```

### Apagar um documento

`DELETE /database/container/{containerId}/document/{documentKey}` · Escrita (`write`) · chave de conta ou de agência

Apaga o documento inteiro. Não tem volta.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string (uuid) | sim | ID do container. |
| `documentKey` | caminho | string | sim | Chave do documento, codificada para URL. |
| `collection` | query | string | não | Coleção. Padrão `default`. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `message` | string | Mensagem sobre o resultado. |
| `container_id` | string (uuid) | ID do container. |
| `document_key` | string | Chave do documento. |
| `collection` | string | Coleção de onde saiu. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Chave do documento ou nome de coleção inválido. |
| `404` |  | Container ou documento não encontrado. |

**Exemplo**

```bash
curl -s -X DELETE "https://waster.sourei.com.br/database/container/$CONTAINER_ID/document/pedido-123?collection=compras" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

## n8n e Evolution

Um n8n e uma Evolution API da própria conta. Só chave de conta (`wc_us_`): chave de agência recebe `403`.

Ligar, remover e trocar credenciais são pedidos assíncronos: a resposta `202` diz que o pedido foi aceito, e o estado aparece em [Listar as aplicações](#listar-as-aplicacoes).

### Listar as aplicações

`GET /apps` · Leitura (`read`) · só chave de conta

Traz as duas aplicações da conta, `n8n` e `evolution`, mesmo as que nunca foram ligadas.

- A resposta traz a chave da Evolution: trate como segredo.

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `available` | boolean | Se a conta pode ligar aplicações. |
| `apps` | object[] | As aplicações. |
| `apps[].product` | string | `n8n` ou `evolution`. |
| `apps[].state` | string | `off`, `pending`, `running`, `stopped` ou `failed`. |
| `apps[].url` | string | Endereço da aplicação. `null` quando não há. |
| `apps[].login` | string | E-mail de acesso. Só no n8n. |
| `apps[].apiKey` | string | Chave da Evolution. Só com ela em `running`. |
| `apps[].lastError` | string | Último erro. Só em `failed`. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/apps" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Ligar uma aplicação

`PUT /apps/{product}` · Escrita (`write`) · só chave de conta

Liga a aplicação, ou religa uma que está parada.

- Acompanhe por [Listar as aplicações](#listar-as-aplicacoes) até `running`.
- Para a Evolution, não mande corpo.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `product` | caminho | string | sim | Valores: `n8n`, `evolution`. |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `email` | string | não | E-mail de acesso ao n8n. Obrigatório para ligar o n8n pela primeira vez ou depois de remover. |
| `password` | string | não | Senha do n8n, nas mesmas condições: 8 ou mais caracteres, com um número e uma maiúscula, até 72 bytes. |

**Resposta `202`**

| Campo | Tipo | Descrição |
|---|---|---|
| `product` | string | Aplicação: `n8n` ou `evolution`. |
| `status` | string | Sempre `pending`: o pedido foi aceito e ainda está sendo aplicado. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` | `access_required` | Faltou `email` ou `password` do n8n. |
| `400` | `invalid_email` | E-mail inválido. |
| `400` | `invalid_password` | Senha fora da regra. |
| `400` | `invalid_product` | Aplicação desconhecida. |
| `403` | `plan_required` | A conta não pode ligar aplicações. |
| `409` | `removing` | A aplicação ainda está sendo removida. |
| `503` | `apps_unavailable` | Aplicações indisponíveis no momento. |

**Exemplo**

```bash
curl -s -X PUT "https://waster.sourei.com.br/apps/n8n" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"voce@sualoja.com.br\",\"password\":\"$N8N_PASSWORD\"}"
```

### Remover uma aplicação

`DELETE /apps/{product}` · Escrita (`write`) · só chave de conta

Remove a aplicação e apaga o banco dela. Não tem volta.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `product` | caminho | string | sim | Valores: `n8n`, `evolution`. |

**Resposta `202`**

| Campo | Tipo | Descrição |
|---|---|---|
| `product` | string | Aplicação: `n8n` ou `evolution`. |
| `status` | string | Sempre `pending`: o pedido foi aceito e ainda está sendo aplicado. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` | `invalid_product` | Aplicação desconhecida. |
| `404` | `not_found` | A conta não tem essa aplicação. |
| `503` | `apps_unavailable` | Aplicações indisponíveis no momento. |

**Exemplo**

```bash
curl -s -X DELETE "https://waster.sourei.com.br/apps/n8n" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Trocar a senha do n8n

`PUT /apps/n8n/password` · Escrita (`write`) · só chave de conta

Troca a senha de acesso ao n8n. A aplicação reinicia com a senha nova.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `password` | string | sim | 8 ou mais caracteres, com um número e uma maiúscula, até 72 bytes. |

**Resposta `202`**

| Campo | Tipo | Descrição |
|---|---|---|
| `product` | string | Aplicação: `n8n` ou `evolution`. |
| `status` | string | Sempre `pending`: o pedido foi aceito e ainda está sendo aplicado. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` | `invalid_password` | Senha fora da regra. |
| `404` | `app_not_found` | A conta não tem n8n. |
| `503` | `apps_unavailable` | Aplicações indisponíveis no momento. |

**Exemplo**

```bash
curl -s -X PUT "https://waster.sourei.com.br/apps/n8n/password" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d "{\"password\":\"$N8N_PASSWORD\"}"
```

### Gerar chave nova da Evolution

`POST /apps/evolution/key` · Escrita (`write`) · só chave de conta

Gera outra chave de API para a Evolution. A anterior deixa de valer.

- A chave nova não vem nesta resposta: leia em [Listar as aplicações](#listar-as-aplicacoes) quando a aplicação voltar a `running`.

**Resposta `202`**

| Campo | Tipo | Descrição |
|---|---|---|
| `product` | string | Aplicação: `n8n` ou `evolution`. |
| `status` | string | Sempre `pending`: o pedido foi aceito e ainda está sendo aplicado. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `404` | `not_found` | A conta não tem Evolution. |
| `503` | `apps_unavailable` | Aplicações indisponíveis no momento. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/apps/evolution/key" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

## Agência

Rotas da própria agência: chave `wc_ag_`, sem o header `x-workspace`. Cobrem perfil, onboarding, equipe, convites, carteira de clientes e contas de cliente.

Para operar um cliente da carteira (containers, boosters, logs, banco), use as rotas das outras áreas com a chave da agência e `x-workspace: <workspaceId do cliente>`. O `workspaceId` vem na carteira.

Nas escritas de perfil, equipe e contas vale o papel de quem criou a chave: `owner` ou `admin` podem; `member` recebe `403` com `PARTNER_ROLE_FORBIDDEN`.

### Ver os dados da agência

`GET /partners/me` · Leitura (`read`) · só chave de agência

Traz o cadastro da agência. Qualquer membro da equipe pode ler.

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `partnerId` | string (uuid) | ID da agência. |
| `legalName` | string | Razão social. Pode vir `null`. |
| `tradeName` | string | Nome fantasia. Pode vir `null`. |
| `taxId` | string | Documento da agência (CNPJ ou CPF). Pode vir `null`. |
| `taxIdType` | string | Tipo do documento, como `cnpj` ou `cpf`. Pode vir `null`. |
| `phone` | string | Telefone. Pode vir `null`. |
| `country` | string | País (código de duas letras). Pode vir `null`. |
| `addressLine1` | string | Endereço. Pode vir `null`. |
| `addressLine2` | string | Complemento. Pode vir `null`. |
| `city` | string | Cidade. Pode vir `null`. |
| `state` | string | Estado. Pode vir `null`. |
| `postalCode` | string | CEP. Pode vir `null`. |
| `logoUrl` | string | Endereço do logo. Pode vir `null`. |
| `website` | string | Site. Pode vir `null`. |
| `supportEmail` | string | E-mail de suporte. Pode vir `null`. |
| `billingEmail` | string | E-mail de cobrança da agência. Pode vir `null`. |
| `currency` | string | Moeda de cobrança da agência, como `BRL`. Só leitura. Pode vir `null`. |
| `affiliateId` | integer | ID de afiliado da agência no programa de indicação. `null` até ser ativado. |
| `beta` | boolean | Se a agência tem acesso às telas em beta. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `404` | `PARTNER_PROFILE_NOT_FOUND` | A agência não tem cadastro. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/partners/me" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Editar os dados da agência

`PATCH /partners/me` · Escrita (`write`) · só chave de agência

Altera o cadastro da agência e devolve o cadastro já gravado. Cada campo é independente: sem o campo, nada muda; com `null` ou texto vazio, o campo é apagado.

- Precisa de pelo menos um campo conhecido.
- `taxId` e `taxIdType` só podem ser gravados uma vez; depois, não mudam nem são apagados.
- `billingEmail` não pode ser de outra conta nem de outra agência.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `legalName` | string | não | Razão social. Aceita `null`. |
| `tradeName` | string | não | Nome fantasia. Aceita `null`. |
| `phone` | string | não | Telefone, como `+5511999999999`. Aceita `null`. |
| `country` | string | não | País, como `BR`. Aceita `null`. |
| `addressLine1` | string | não | Endereço. Aceita `null`. |
| `addressLine2` | string | não | Complemento. Aceita `null`. |
| `city` | string | não | Cidade. Aceita `null`. |
| `state` | string | não | Estado. Aceita `null`. |
| `postalCode` | string | não | CEP. Aceita `null`. |
| `logoUrl` | string | não | Endereço do logo (http ou https). Aceita `null`. |
| `website` | string | não | Site (http ou https). Aceita `null`. |
| `supportEmail` | string | não | E-mail de suporte. Aceita `null`. |
| `billingEmail` | string | não | E-mail de cobrança da agência. Aceita `null`. |
| `taxId` | string | não | Documento (CNPJ ou CPF). Gravado uma vez só. |
| `taxIdType` | string | não | Tipo do documento, como `cnpj` ou `cpf`. Gravado uma vez só. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `partnerId` | string (uuid) | ID da agência. |
| `legalName` | string | Razão social. Pode vir `null`. |
| `tradeName` | string | Nome fantasia. Pode vir `null`. |
| `taxId` | string | Documento da agência (CNPJ ou CPF). Pode vir `null`. |
| `taxIdType` | string | Tipo do documento, como `cnpj` ou `cpf`. Pode vir `null`. |
| `phone` | string | Telefone. Pode vir `null`. |
| `country` | string | País (código de duas letras). Pode vir `null`. |
| `addressLine1` | string | Endereço. Pode vir `null`. |
| `addressLine2` | string | Complemento. Pode vir `null`. |
| `city` | string | Cidade. Pode vir `null`. |
| `state` | string | Estado. Pode vir `null`. |
| `postalCode` | string | CEP. Pode vir `null`. |
| `logoUrl` | string | Endereço do logo. Pode vir `null`. |
| `website` | string | Site. Pode vir `null`. |
| `supportEmail` | string | E-mail de suporte. Pode vir `null`. |
| `billingEmail` | string | E-mail de cobrança da agência. Pode vir `null`. |
| `currency` | string | Moeda de cobrança da agência, como `BRL`. Só leitura. Pode vir `null`. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` | `NO_VALID_FIELDS` | Nenhum campo conhecido no corpo. |
| `400` | `SUPPORT_EMAIL_INVALID` | `supportEmail` inválido. |
| `400` | `BILLING_EMAIL_INVALID` | `billingEmail` inválido. |
| `400` | `WEBSITE_INVALID` | `website` não é http ou https. |
| `400` | `LOGO_URL_INVALID` | `logoUrl` não é http ou https. |
| `400` | `TAX_ID_INVALID` | Documento inválido para o tipo informado. |
| `400` | `TAX_ID_TYPE_INVALID` | Tipo de documento não aceito. |
| `403` | `PARTNER_ROLE_FORBIDDEN` | Quem criou a chave é `member`. |
| `409` | `BILLING_EMAIL_ALREADY_REGISTERED` | O e-mail de cobrança já é usado por outra conta ou agência. |
| `409` | `TAX_ID_ALREADY_SET` | O documento já foi gravado e não muda. |
| `409` | `TAX_ID_ALREADY_REGISTERED` | Outra agência já usa este documento. |

**Exemplo**

```bash
curl -s -X PATCH "https://waster.sourei.com.br/partners/me" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{
    "tradeName": "XYZ Marketing",
    "phone": "+5511999999999",
    "website": "https://xyz.com.br"
  }'
```

### Ver o onboarding da agência

`GET /partners/me/onboarding` · Leitura (`read`) · só chave de agência

Mostra o andamento dos três passos do onboarding (`profile`, `referral` e `account`) e o link de indicação.

- `profile` fecha sozinho quando o cadastro tem nome e telefone.
- `referral.status`: `ready` (link pronto), `provisioning` (sendo criado; consulte de novo em instantes) ou `unavailable` (recusado, em geral por falta de telefone no cadastro).

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `status` | string | Situação do onboarding: `pending`, `completed` ou `dismissed`. |
| `steps` | object | Os três passos. |
| `steps.profile` | object | Cadastro da agência. |
| `steps.profile.status` | string | Situação do passo. Valores: `pending`, `done`, `skipped`. |
| `steps.profile.completedAt` | string (date-time) | Quando saiu de `pending`. `null` enquanto pendente. |
| `steps.referral` | object | Link de indicação. |
| `steps.referral.status` | string | Situação do passo. Valores: `pending`, `done`, `skipped`. |
| `steps.referral.completedAt` | string (date-time) | Quando saiu de `pending`. `null` enquanto pendente. |
| `steps.account` | object | Primeira conta de cliente. |
| `steps.account.status` | string | Situação do passo. Valores: `pending`, `done`, `skipped`. |
| `steps.account.completedAt` | string (date-time) | Quando saiu de `pending`. `null` enquanto pendente. |
| `referral` | object | Programa de indicação da agência. |
| `referral.status` | string | Situação do link de indicação. Valores: `ready`, `provisioning`, `unavailable`. |
| `referral.affiliateId` | integer | ID de afiliado. `null` enquanto não existir. |
| `referral.link` | string | Link de indicação da agência. Pode vir `null`. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/partners/me/onboarding" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Atualizar o onboarding da agência

`PATCH /partners/me/onboarding` · Escrita (`write`) · só chave de agência

Conclui ou pula um passo, ou fecha o assistente inteiro. Devolve o mesmo formato da leitura.

- Idempotente: repetir não muda a data já gravada, e `dismiss` nunca desfaz uma conclusão.
- O passo `account` fecha sozinho quando a agência cria uma conta de cliente. Vincular uma conta existente não fecha: conclua com `{"step": "account", "action": "complete"}`.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `step` | string | não | Passo a resolver. Obrigatório com `complete` e `skip`. O `profile` não aceita ação. Valores: `referral`, `account`. |
| `action` | string | sim | `complete` ou `skip` resolvem o `step`; `dismiss`, sem `step`, fecha o assistente. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `status` | string | Situação do onboarding: `pending`, `completed` ou `dismissed`. |
| `steps` | object | Os três passos. |
| `steps.profile` | object | Cadastro da agência. |
| `steps.profile.status` | string | Situação do passo. Valores: `pending`, `done`, `skipped`. |
| `steps.profile.completedAt` | string (date-time) | Quando saiu de `pending`. `null` enquanto pendente. |
| `steps.referral` | object | Link de indicação. |
| `steps.referral.status` | string | Situação do passo. Valores: `pending`, `done`, `skipped`. |
| `steps.referral.completedAt` | string (date-time) | Quando saiu de `pending`. `null` enquanto pendente. |
| `steps.account` | object | Primeira conta de cliente. |
| `steps.account.status` | string | Situação do passo. Valores: `pending`, `done`, `skipped`. |
| `steps.account.completedAt` | string (date-time) | Quando saiu de `pending`. `null` enquanto pendente. |
| `referral` | object | Programa de indicação da agência. |
| `referral.status` | string | Situação do link de indicação. Valores: `ready`, `provisioning`, `unavailable`. |
| `referral.affiliateId` | integer | ID de afiliado. `null` enquanto não existir. |
| `referral.link` | string | Link de indicação da agência. Pode vir `null`. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` | `AGENCY_ONBOARDING_INVALID_BODY` | O corpo não é `{ step, action }` nem `{ "action": "dismiss" }`. |
| `400` | `AGENCY_ONBOARDING_STEP_NOT_DECLARABLE` | Ação no passo `profile`. |

**Exemplo**

```bash
curl -s -X PATCH "https://waster.sourei.com.br/partners/me/onboarding" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"step":"referral","action":"complete"}'
```

### Listar a equipe

`GET /partners/me/members` · Leitura (`read`) · só chave de agência

Lista os membros da equipe da agência, com o papel de cada um.

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `members` | object[] | Membros da equipe. |
| `members[].userId` | string (uuid) | ID do usuário. |
| `members[].email` | string (email) | E-mail. |
| `members[].name` | string | Nome. |
| `members[].role` | string | Papel na equipe. Valores: `owner`, `admin`, `member`. |
| `members[].joinedAt` | string (date-time) | Quando entrou na equipe. |
| `total` | integer | Total de membros. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/partners/me/members" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Trocar o papel de um membro

`PATCH /partners/me/members/{userId}/role` · Escrita (`write`) · só chave de agência

Troca um membro entre `admin` e `member`. Só o `owner` pode, e ninguém troca o próprio papel nem o do `owner`.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `userId` | caminho | string | sim | ID do membro (o `userId` da lista da equipe). |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `role` | string | sim | Papel novo. Valores: `admin`, `member`. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `userId` | string | ID do membro. |
| `role` | string | Papel depois da troca. Valores: `admin`, `member`. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` | `INVALID_MEMBER_ROLE` | Papel ausente ou diferente de `admin` e `member`. |
| `400` | `CANNOT_CHANGE_SELF_ROLE` | Tentou trocar o próprio papel. |
| `403` | `PARTNER_ROLE_FORBIDDEN` | Quem criou a chave não é o `owner`. |
| `403` | `CANNOT_CHANGE_OWNER_ROLE` | Tentou trocar o papel do `owner`. |
| `404` | `MEMBER_NOT_FOUND` | Não há esse membro na equipe. |

**Exemplo**

```bash
curl -s -X PATCH "https://waster.sourei.com.br/partners/me/members/$USER_ID/role" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"role":"admin"}'
```

### Remover um membro

`DELETE /partners/me/members/{userId}` · Escrita (`write`) · só chave de agência

Tira a pessoa da equipe. Ela perde na hora o acesso a todos os clientes da carteira.

- O `owner` não pode ser removido, e ninguém remove a si mesmo.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `userId` | caminho | string | sim | ID do membro. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `removed` | boolean | Sempre `true` quando deu certo. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` | `CANNOT_REMOVE_SELF` | Tentou remover a si mesmo. |
| `403` | `PARTNER_ROLE_FORBIDDEN` | Quem criou a chave é `member`. |
| `403` | `CANNOT_REMOVE_OWNER` | Tentou remover o `owner`. |
| `404` | `MEMBER_NOT_FOUND` | Não há esse membro na equipe. |

**Exemplo**

```bash
curl -s -X DELETE "https://waster.sourei.com.br/partners/me/members/$USER_ID" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Convidar para a equipe

`POST /partners/me/members/invites` · Escrita (`write`) · só chave de agência

Convida um e-mail para a equipe. A pessoa só entra quando aceita; a partir daí, vê e opera todos os clientes da carteira. Quem não tem conta na Wascer cria pelo link do convite.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `email` | string | sim | E-mail de quem vai ser convidado. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (uuid) | ID do convite. |
| `email` | string (email) | E-mail convidado. |
| `expiresAt` | string (date-time) | Quando o convite vence. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `403` | `PARTNER_ROLE_FORBIDDEN` | Quem criou a chave é `member`. |
| `409` | `INVITE_ALREADY_PENDING` | Já há um convite pendente para este e-mail. |
| `409` | `ALREADY_IN_ANOTHER_AGENCY` | A pessoa já é de outra agência. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/partners/me/members/invites" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@agencia.com.br"}'
```

### Listar convites da equipe

`GET /partners/me/members/invites` · Leitura (`read`) · só chave de agência

Lista os convites da equipe, do mais recente para o mais antigo.

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `invites` | object[] | Convites. |
| `invites[].id` | string (uuid) | ID do convite. |
| `invites[].email` | string (email) | E-mail convidado. |
| `invites[].status` | string | Situação do convite. |
| `invites[].expiresAt` | string (date-time) | Quando vence. |
| `invites[].createdAt` | string (date-time) | Quando foi criado. |
| `total` | integer | Total de convites. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/partners/me/members/invites" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Reenviar convite da equipe

`POST /partners/me/members/invites/{id}/resend` · Escrita (`write`) · só chave de agência

Renova a validade do convite por mais 48 horas e manda o e-mail de novo, com o mesmo link.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string | sim | ID do convite (da lista de convites). |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `resent` | boolean | Sempre `true` quando deu certo. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `403` | `PARTNER_ROLE_FORBIDDEN` | Quem criou a chave é `member`. |
| `404` | `INVITE_NOT_FOUND` | Convite não encontrado. |
| `409` | `INVITE_NO_LONGER_PENDING` | O convite já foi aceito ou cancelado. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/partners/me/members/invites/$INVITE_ID/resend" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Cancelar convite da equipe

`DELETE /partners/me/members/invites/{id}` · Escrita (`write`) · só chave de agência

Cancela o convite. O link deixa de funcionar.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string | sim | ID do convite. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `revoked` | boolean | Sempre `true` quando deu certo. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `403` | `PARTNER_ROLE_FORBIDDEN` | Quem criou a chave é `member`. |
| `404` | `INVITE_NOT_FOUND` | Convite não encontrado. |

**Exemplo**

```bash
curl -s -X DELETE "https://waster.sourei.com.br/partners/me/members/invites/$INVITE_ID" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Listar a carteira de clientes

`GET /partners/me/wallet` · Leitura (`read`) · só chave de agência

Lista os clientes da agência, com plano, uso, containers e o que precisa de atenção. O `workspaceId` de cada cliente é o valor do header `x-workspace` para operar a conta dele.

- Os filtros se combinam. Valor desconhecido em filtro é ignorado.
- `search`, `sortBy` e `sortDir` ainda podem mudar.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `userId` | query | string | não | Busca um cliente pelo ID do usuário. |
| `workspaceId` | query | string | não | Busca um cliente pelo `workspaceId`. |
| `sortDir` | query | string | não | Direção. Padrão `desc`. Valores: `asc`, `desc`. |
| `sortBy` | query | string | não | Ordena por data de criação, e-mail ou uso do plano. Padrão `created_at`. Valores: `created_at`, `email`, `usage`. |
| `attention` | query | string | não | Com `true`, só os clientes que precisam de atenção. |
| `signup` | query | string | não | Situação do cadastro de cobrança do cliente. Valores: `complete`, `missing_card`, `missing_profile`, `pending`. |
| `containerStatus` | query | string | não | Clientes com pelo menos um container neste status. Valores: `active`, `provisioning`, `error`, `suspended`, `inactive`. |
| `managed` | query | string | não | Se a agência administra a assinatura do cliente. Valores: `true`, `false`. |
| `payer` | query | string | não | Quem paga a assinatura: a agência (`agency`), o próprio cliente (`self`) ou ninguém (`none`). |
| `origin` | query | string | não | Como o cliente entrou na carteira: criado pela agência (`created`) ou vinculado (`linked`). |
| `status` | query | string | não | Situação da assinatura do cliente. Valores: `active`, `suspended`, `cancelled`, `no_plan`. |
| `search` | query | string | não | Trecho do e-mail, do identificador ou nome de container, ou de um domínio. |
| `perPage` | query | number | não | Itens por página. Padrão 20, máximo 100. |
| `page` | query | number | não | Página. Padrão 1. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `clients` | object[] | Clientes da página. |
| `clients[].workspaceId` | string (uuid) | Valor do header `x-workspace` para operar o cliente. |
| `clients[].userId` | string (uuid) | ID do usuário do cliente. |
| `clients[].name` | string | Nome do cliente. |
| `clients[].email` | string (email) | E-mail do cliente. |
| `clients[].externalId` | integer | ID do cliente no sistema de cobrança, quando houver. Pode vir `null`. |
| `clients[].type` | string | `self` se o cliente se cadastrou sozinho; `managed` nos outros casos. |
| `clients[].origin` | string | `created` se a agência criou a conta; `linked` se a conta foi vinculada. |
| `clients[].plan` | string | Nome do plano atual. `null` sem assinatura. |
| `clients[].usagePercent` | number | Uso do limite mensal de requisições, em porcentagem. |
| `clients[].identifier` | string | Identificador do container mais recente. Pode vir `null`. |
| `clients[].domain` | string | Domínio próprio mais antigo desse container. Pode vir `null`. |
| `clients[].status` | string | Situação da assinatura. Valores: `active`, `suspended`, `cancelled`, `no_plan`. |
| `clients[].payer` | string | Quem paga a assinatura, do ponto de vista da agência. Valores: `agency`, `self`, `none`. |
| `clients[].managedByAgency` | boolean | Se a agência administra a assinatura. |
| `clients[].onboarding` | object | Cadastro de cobrança do cliente. |
| `clients[].onboarding.status` | string | Situação do último link de cadastro enviado. Valores: `none`, `sent`, `expired`, `completed`. |
| `clients[].onboarding.hasCard` | boolean | Se o cliente tem cartão salvo. |
| `clients[].onboarding.hasBillingProfile` | boolean | Se o endereço de cobrança está completo. |
| `clients[].onboarding.currencyCode` | string | Moeda do cliente. `null` enquanto não definida. |
| `clients[].containers` | object[] | Todos os containers do cliente, do mais novo para o mais antigo. |
| `clients[].containers[].id` | string (uuid) | ID do container. |
| `clients[].containers[].name` | string | Nome do container. |
| `clients[].containers[].identifier` | string | Identificador do container. Pode vir `null`. |
| `clients[].containers[].status` | string | Situação do container. Valores: `active`, `provisioning`, `error`, `suspended`, `inactive`. |
| `clients[].containers[].domains` | string[] | Domínios próprios, do mais antigo para o mais novo. |
| `clients[].containers[].defaultDomain` | string | Endereço padrão do container. Pode vir `null`. |
| `clients[].containers[].requestsThisMonth` | integer | Requisições no mês corrente. |
| `clients[].signup` | string | Resumo do cadastro de cobrança: `complete`, `missing_card`, `missing_profile` ou `pending`. |
| `clients[].attentionReasons` | string[] | Por que o cliente precisa de atenção: `plan_suspended`, `usage_high` (uso acima de 90%), `container_error` ou `container_suspended`. Vazio = nada a fazer. |
| `page` | integer | Página atual. |
| `perPage` | integer | Itens por página. |
| `total` | integer | Total de clientes no filtro. |
| `totalPages` | integer | Total de páginas. |
| `attentionTotal` | integer | Quantos clientes da carteira inteira precisam de atenção, sem filtro. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/partners/me/wallet?attention=true&perPage=50" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Criar conta de cliente

`POST /partners/me/accounts` · Escrita (`write`) · só chave de agência

Cria uma conta de cliente na carteira da agência, sem custo. A agência já pode operar a conta com `x-workspace` antes do primeiro login do cliente, que recebe um e-mail para criar a senha.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `email` | string | sim | E-mail do cliente. |
| `name` | string | sim | Nome do cliente. |
| `locale` | string | não | Idioma do e-mail para o cliente. Valores: `pt-BR`, `en`. Padrão: `pt-BR`. |

**Resposta `201`**

| Campo | Tipo | Descrição |
|---|---|---|
| `workspaceId` | string (uuid) | Valor do header `x-workspace` para operar a conta. |
| `userId` | string (uuid) | ID do usuário do cliente. |
| `email` | string (email) | E-mail do cliente. |
| `credentialPending` | boolean | Se `true`, o acesso do cliente ainda está sendo criado; a conta já pode ser operada. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `403` | `PARTNER_ROLE_FORBIDDEN` | Quem criou a chave é `member`. |
| `409` | `EMAIL_ALREADY_REGISTERED` | Já existe conta com este e-mail. Para trazer à carteira, use "Vincular conta existente". |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/partners/me/accounts" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"email":"ze@cliente.com.br","name":"Zé Cliente","locale":"pt-BR"}'
```

### Vincular conta existente

`POST /partners/me/accounts/link` · Escrita (`write`) · só chave de agência

Convida o dono de uma conta que já existe a ser atendido pela agência. Nada muda até ele aceitar. O link vale 1 hora.

- A resposta é a mesma exista a conta ou não.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `email` | string | sim | E-mail do dono da conta. |

**Resposta `202`**: sem dados no corpo; confira só o status.

**Erros**

| Status | Código | Quando |
|---|---|---|
| `403` | `PARTNER_ROLE_FORBIDDEN` | Quem criou a chave é `member`. |
| `409` | `ALREADY_MANAGED_BY_AGENCY` | A conta já é atendida por uma agência. |
| `409` | `INVITE_ALREADY_PENDING` | Já há um convite seu pendente para este e-mail. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/partners/me/accounts/link" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"email":"dono@cliente.com.br"}'
```

### Listar convites de vínculo

`GET /partners/me/accounts/link` · Leitura (`read`) · só chave de agência

Lista os convites de vínculo enviados pela agência, com a situação de cada um.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `status` | query | string | não | Filtra pela situação. Valor desconhecido é ignorado. Valores: `pending`, `accepted`, `expired`, `revoked`. |
| `search` | query | string | não | Trecho do e-mail. |
| `perPage` | query | number | não | Itens por página. Padrão 20, máximo 100. |
| `page` | query | number | não | Página. Padrão 1. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `invites` | object[] | Convites de vínculo. |
| `invites[].email` | string | E-mail convidado. |
| `invites[].status` | string | Situação do convite. Valores: `pending`, `accepted`, `expired`, `revoked`. |
| `invites[].expiresAt` | string (date-time) | Quando vence. |
| `invites[].createdAt` | string (date-time) | Quando foi enviado. |
| `total` | integer | Total de convites. |
| `page` | integer | Página atual. |
| `perPage` | integer | Itens por página. |
| `totalPages` | integer | Total de páginas. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/partners/me/accounts/link" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Reenviar convite de vínculo

`POST /partners/me/accounts/link/resend` · Escrita (`write`) · só chave de agência

Gera um link novo, válido por 1 hora, cancela o anterior e manda o e-mail de novo ao dono da conta.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `email` | string | sim | E-mail do convite. |

**Resposta `200`**: sem dados no corpo; confira só o status.

**Erros**

| Status | Código | Quando |
|---|---|---|
| `403` | `PARTNER_ROLE_FORBIDDEN` | Quem criou a chave é `member`. |
| `404` | `INVITE_NOT_FOUND` | A agência não tem convite para este e-mail. |
| `409` | `ALREADY_MANAGED_BY_AGENCY` | A conta já é atendida pela agência. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/partners/me/accounts/link/resend" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"email":"dono@cliente.com.br"}'
```
