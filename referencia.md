# Referência da API da conta

Todas as rotas que aceitam chave de API, com parâmetros, corpo, resposta, erros e exemplo. Com uma chave só, um sistema ou um agente de IA faz pela API o que você faz no painel nestas áreas. Para criar a chave e entender as permissões, veja [Chaves de API](https://wascer.com/docs/api-keys).

O resumo por área está em [Recursos](https://wascer.com/docs/recursos). A mesma referência, em formato de máquina: [account-openapi.json](https://wascer.com/docs/account-openapi.json).

## Como chamar

- URL base: `https://waster.sourei.com.br`
- Chave no header: `Authorization: Bearer <chave>`. Chave de conta começa com `wc_us_`; de agência, com `wc_ag_`.
- Mande um `x-request-id` (UUID) em cada chamada. Ele volta na resposta e ajuda o suporte a achar a sua requisição.
- Corpo em JSON, com `Content-Type: application/json`.
- Permissão exigida pelo método: `GET` pede `read`; `POST`, `PUT`, `PATCH` e `DELETE` pedem `write`. Quem tem `write` também lê. Exceção: [Conectar o GitHub](#conectar-o-github) é `GET` e pede `write`, porque inicia uma conexão.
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
| Loja de tags da agência | [Conectar o GitHub](#conectar-o-github) | `GET /partners/me/store/github/authorize-url` | agência | `write` |
| Loja de tags da agência | [Listar as conexões com o GitHub](#listar-as-conexoes-com-o-github) | `GET /partners/me/store/github/connections` | agência | `read` |
| Loja de tags da agência | [Listar os repositórios do GitHub](#listar-os-repositorios-do-github) | `GET /partners/me/store/github/repos` | agência | `read` |
| Loja de tags da agência | [Publicar uma tag](#publicar-uma-tag) | `POST /partners/me/store/tags` | agência | `write` |
| Loja de tags da agência | [Listar as tags da agência](#listar-as-tags-da-agencia) | `GET /partners/me/store/tags` | agência | `read` |
| Loja de tags da agência | [Editar uma tag](#editar-uma-tag) | `PATCH /partners/me/store/tags/{id}` | agência | `write` |
| Loja de tags da agência | [Excluir uma tag](#excluir-uma-tag) | `DELETE /partners/me/store/tags/{id}` | agência | `write` |
| Loja de tags da agência | [Desconectar o GitHub](#desconectar-o-github) | `DELETE /partners/me/store/github/connections/{id}` | agência | `write` |
| Conta e pessoas | [Ver os dados da conta](#ver-os-dados-da-conta) | `GET /user` | conta ou agência | `read` |
| Conta e pessoas | [Ver a identidade da conta](#ver-a-identidade-da-conta) | `GET /users/me` | conta | `read` |
| Conta e pessoas | [Configurar alertas de uso](#configurar-alertas-de-uso) | `PUT /user/notifications` | conta ou agência | `write` |
| Conta e pessoas | [Adicionar e-mail de alerta](#adicionar-e-mail-de-alerta) | `POST /user/email` | conta ou agência | `write` |
| Conta e pessoas | [Remover e-mail de alerta](#remover-e-mail-de-alerta) | `DELETE /user/email` | conta ou agência | `write` |
| Conta e pessoas | [Adicionar telefone de alerta](#adicionar-telefone-de-alerta) | `POST /user/phone` | conta ou agência | `write` |
| Conta e pessoas | [Remover telefone de alerta](#remover-telefone-de-alerta) | `DELETE /user/phone` | conta ou agência | `write` |
| Conta e pessoas | [Listar pessoas com acesso](#listar-pessoas-com-acesso) | `GET /user/workspaces/members` | conta ou agência | `read` |
| Conta e pessoas | [Trocar o papel de uma pessoa](#trocar-o-papel-de-uma-pessoa) | `PATCH /user/workspaces/{memberId}/role` | conta ou agência | `write` |
| Conta e pessoas | [Remover o acesso de uma pessoa](#remover-o-acesso-de-uma-pessoa) | `DELETE /user/workspaces/{memberId}` | conta ou agência | `write` |
| Conta e pessoas | [Convidar uma pessoa](#convidar-uma-pessoa) | `POST /user/invites` | conta ou agência | `write` |
| Conta e pessoas | [Listar convites de pessoas](#listar-convites-de-pessoas) | `GET /user/invites` | conta ou agência | `read` |
| Conta e pessoas | [Reenviar convite de pessoa](#reenviar-convite-de-pessoa) | `POST /user/invites/{id}/resend` | conta ou agência | `write` |
| Conta e pessoas | [Cancelar convite de pessoa](#cancelar-convite-de-pessoa) | `DELETE /user/invites/{id}` | conta ou agência | `write` |
| Suporte | [Listar tickets](#listar-tickets) | `GET /tickets` | conta ou agência | `read` |
| Suporte | [Anexar uma imagem](#anexar-uma-imagem) | `POST /tickets/attachments` | conta ou agência | `write` |
| Suporte | [Abrir um ticket](#abrir-um-ticket) | `POST /tickets` | conta ou agência | `write` |
| Suporte | [Ver um ticket](#ver-um-ticket) | `GET /tickets/{ticketId}` | conta ou agência | `read` |
| Suporte | [Responder um ticket](#responder-um-ticket) | `POST /tickets/{ticketId}/comments` | conta ou agência | `write` |
| Suporte | [Ver o registro de atividade](#ver-o-registro-de-atividade) | `GET /advisory/workspace-audit-logs` | conta ou agência | `read` |
| Templates e integrações | [Listar o catálogo de tags](#listar-o-catalogo-de-tags) | `GET /store/tags` | conta | `read` |
| Templates e integrações | [Curtir uma tag](#curtir-uma-tag) | `POST /store/tags/{id}/like` | conta | `write` |
| Templates e integrações | [Descurtir uma tag](#descurtir-uma-tag) | `DELETE /store/tags/{id}/like` | conta | `write` |
| Templates e integrações | [Ler o README de uma tag](#ler-o-readme-de-uma-tag) | `GET /store/tags/{id}/readme` | conta | `read` |
| Templates e integrações | [Listar integrações](#listar-integracoes) | `GET /integrations` | conta ou agência | `read` |
| Templates e integrações | [Listar templates da integração](#listar-templates-da-integracao) | `GET /integrations/{id}/templates` | conta ou agência | `read` |
| Templates e integrações | [Ativar integração](#ativar-integracao) | `POST /integrations/{id}/activate` | conta ou agência | `write` |
| Templates e integrações | [Listar serviços GTM](#listar-servicos-gtm) | `GET /checkout-gtm/services` | conta ou agência | `read` |
| Templates e integrações | [Criar serviço GTM](#criar-servico-gtm) | `POST /checkout-gtm/services` | conta ou agência | `write` |
| Templates e integrações | [Ver um serviço GTM](#ver-um-servico-gtm) | `GET /checkout-gtm/services/{id}` | conta ou agência | `read` |
| Templates e integrações | [Excluir serviço GTM](#excluir-servico-gtm) | `DELETE /checkout-gtm/services/{id}` | conta ou agência | `write` |
| Templates e integrações | [Configurar o webhook do serviço](#configurar-o-webhook-do-servico) | `PATCH /checkout-gtm/services/{id}/webhook` | conta ou agência | `write` |
| Templates e integrações | [Editar variáveis de um container GTM](#editar-variaveis-de-um-container-gtm) | `PUT /checkout-gtm/services/containers/{containerId}/variables` | conta ou agência | `write` |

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

## Loja de tags da agência

A agência publica no catálogo da Wascer tags, variáveis e clients do GTM que ficam em repositórios dela no GitHub. Só chave de agência (`wc_ag_`), sem o header `x-workspace`.

O caminho é: conectar o GitHub, escolher um repositório da conexão e publicar. A tag entra no catálogo na hora, sem revisão; a Wascer pode bloqueá-la depois.

### Conectar o GitHub

`GET /partners/me/store/github/authorize-url` · Escrita (`write`) · só chave de agência

Devolve um endereço do GitHub para a agência autorizar a Wascer a ler os repositórios dela. A conexão não termina pela API: uma pessoa abre o endereço no navegador, escolhe a conta ou organização do GitHub e os repositórios que a Wascer pode ler, e confirma. O GitHub leva a pessoa de volta ao painel da Wascer, e a conexão nova aparece em [Listar as conexões com o GitHub](#listar-as-conexoes-com-o-github).

- Exceção à regra do método: apesar de ser `GET`, pede `write`, porque inicia uma conexão.
- O endereço vale por 10 minutos e funciona uma vez só. Passou disso, gere outro.
- A conexão fica registrada em nome de quem criou a chave (`connectedBy`).

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `authorizeUrl` | string | Endereço do GitHub para abrir no navegador. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `503` |  | Não foi possível gerar o endereço agora. Tente de novo. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/partners/me/store/github/authorize-url" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Listar as conexões com o GitHub

`GET /partners/me/store/github/connections` · Leitura (`read`) · só chave de agência

Lista as conexões da agência com o GitHub, da mais nova para a mais antiga. Nenhum token do GitHub aparece na resposta.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `includeRevoked` | query | string | não | Com `true`, inclui as conexões já desconectadas. Outro valor é ignorado. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `connections` | object[] | Conexões. Sem nenhuma, lista vazia. |
| `connections[].id` | string (uuid) | ID da conexão. É o `connectionId` das outras rotas. |
| `connections[].githubLogin` | string | Login no GitHub de quem autorizou. |
| `connections[].connectedBy` | string (uuid) | ID do usuário Wascer que gerou o endereço de autorização. |
| `connections[].createdAt` | string (date-time) | Quando a conexão foi feita. |
| `connections[].isActive` | boolean | `false` quando a conexão foi desconectada. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/partners/me/store/github/connections" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Listar os repositórios do GitHub

`GET /partners/me/store/github/repos` · Leitura (`read`) · só chave de agência

Lista os repositórios que uma conexão enxerga, para escolher o `repoId` ao publicar ou editar uma tag. Consulta o GitHub na hora.

- Lista vazia: o app da Wascer não está instalado em nenhuma conta do GitHub que essa conexão alcança.
- Com `search`, o filtro vale só para a página que o GitHub devolveu, e `total` vem `null`.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `connectionId` | query | string | sim | ID da conexão (de [Listar as conexões com o GitHub](#listar-as-conexoes-com-o-github)). |
| `search` | query | string | não | Trecho de `owner/repo`, sem diferenciar maiúsculas. Até 200 caracteres. |
| `perPage` | query | number | não | Itens por página. Padrão 20, máximo 100. |
| `page` | query | number | não | Página. Padrão 1. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `repositories` | object[] | Repositórios da página. |
| `repositories[].id` | integer | ID do repositório no GitHub. É o `repoId` da tag. |
| `repositories[].fullName` | string | Nome no formato `owner/repo`. |
| `repositories[].defaultBranch` | string | Branch padrão. |
| `repositories[].private` | boolean | Se o repositório é privado. |
| `page` | integer | Página atual. |
| `perPage` | integer | Itens por página. |
| `total` | integer | Total de repositórios. `null` quando não se sabe. |
| `hasNextPage` | boolean | Se existe página depois desta. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `404` | `CONNECTION_NOT_FOUND` | A conexão não existe, foi desconectada ou é de outra agência. |
| `409` | `GITHUB_REAUTH_REQUIRED` | O acesso ao GitHub venceu. Conecte o GitHub de novo. |
| `502` | `GITHUB_UNAVAILABLE` | O GitHub não respondeu. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/partners/me/store/github/repos?connectionId=$CONNECTION_ID&perPage=50" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Publicar uma tag

`POST /partners/me/store/tags` · Escrita (`write`) · só chave de agência

Publica no catálogo uma tag que está num repositório do GitHub da agência. A tag entra no catálogo na hora.

- Nome do repositório, branch padrão e README vêm do GitHub pela conexão; não vão no corpo.
- O `title` não é traduzido. A descrição vai em `translations`, um item por idioma, e é opcional.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `title` | string | sim | Nome da tag. Até 160 caracteres. |
| `type` | string | sim | Tipo. Valores: `server_tag`, `server_variable`, `server_client`, `web_tag`. |
| `connectionId` | string | sim | ID da conexão com o GitHub. |
| `repoId` | integer | sim | ID do repositório no GitHub (de [Listar os repositórios do GitHub](#listar-os-repositorios-do-github)). |
| `icon` | string | não | Nome de um ícone Lucide. Até 64 caracteres. |
| `translations` | object[] | não | Descrições por idioma. |
| `translations[].locale` | string | sim | Idioma, sem repetir. Valores: `pt-BR`, `en`, `en-GB`, `de`, `hr`. |
| `translations[].description` | string | sim | Descrição. Até 200 caracteres. |

**Resposta `201`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (uuid) | ID da tag. |
| `title` | string | Nome da tag. |
| `type` | string | Tipo. Valores: `server_tag`, `server_variable`, `server_client`, `web_tag`. |
| `category` | string | Categoria no catálogo. Valores: `tag`, `variable`, `client`, `web_tag`. |
| `icon` | string | Ícone. Pode vir `null`. |
| `repoFullName` | string | Repositório, no formato `owner/repo`. |
| `repoUrl` | string | Página do repositório no GitHub. |
| `repoDefaultBranch` | string | Branch padrão do repositório. |
| `hasReadme` | boolean | Se o repositório tem README. |
| `downloadPath` | string | Caminho de download da tag na API da Wascer. |
| `isActive` | boolean | Se a tag está ligada. |
| `blockedAt` | string (date-time) | Quando a Wascer bloqueou a tag. `null` se não está bloqueada. |
| `blockedReason` | string | Motivo do bloqueio. Pode vir `null`. |
| `likesCount` | integer | Curtidas. |
| `publishedBy` | string (uuid) | ID do usuário que publicou; com chave, quem criou a chave. |
| `translations` | object[] | Descrições gravadas. |
| `translations[].locale` | string | Idioma. |
| `translations[].description` | string | Descrição. |
| `createdAt` | string (date-time) | Quando foi publicada. |
| `updatedAt` | string (date-time) | Última alteração. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Corpo inválido: `title` faltando ou com mais de 160 caracteres, `type` fora da lista, `connectionId` ou `repoId` faltando, `icon` ou `translations` malformados. |
| `400` | `INVALID_LOCALE` | Idioma fora da lista. |
| `400` | `DUPLICATE_LOCALE` | Dois itens com o mesmo idioma. |
| `400` | `DESCRIPTION_TOO_LONG` | Descrição com mais de 200 caracteres. |
| `404` | `CONNECTION_NOT_FOUND` | A conexão não existe, foi desconectada ou é de outra agência. |
| `404` | `REPO_NOT_ACCESSIBLE` | A conexão não enxerga esse repositório. |
| `409` | `GITHUB_REAUTH_REQUIRED` | O acesso ao GitHub venceu. Conecte o GitHub de novo. |
| `502` | `GITHUB_UNAVAILABLE` | O GitHub não respondeu. Nada foi gravado. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/partners/me/store/tags" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d "{
    \"title\": \"Meta CAPI\",
    \"type\": \"server_tag\",
    \"connectionId\": \"$CONNECTION_ID\",
    \"repoId\": 123456789,
    \"translations\": [{\"locale\": \"pt-BR\", \"description\": \"Envia eventos para a API de Conversões da Meta.\"}]
  }"
```

### Listar as tags da agência

`GET /partners/me/store/tags` · Leitura (`read`) · só chave de agência

Lista as tags da agência, da mais nova para a mais antiga, inclusive as desligadas e as bloqueadas. Tags excluídas não aparecem.

- Tag bloqueada traz o motivo em `blockedReason`.
- Esta rota não consulta o GitHub: `hasReadme` é o valor lido na publicação ou na última troca de repositório.
- Valor desconhecido em `type` ou `status` é ignorado.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `search` | query | string | não | Trecho do título, sem diferenciar maiúsculas. Até 200 caracteres. |
| `type` | query | string | não | Filtra pelo tipo. Valores: `server_tag`, `server_variable`, `server_client`, `web_tag`. |
| `status` | query | string | não | `active` (ligada e sem bloqueio), `inactive` (desligada) ou `blocked` (bloqueada pela Wascer). |
| `perPage` | query | number | não | Itens por página. Padrão 20, máximo 100. |
| `page` | query | number | não | Página. Padrão 1. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `tags` | object[] | Tags da página. |
| `tags[].id` | string (uuid) | ID da tag. |
| `tags[].title` | string | Nome da tag. |
| `tags[].type` | string | Tipo. Valores: `server_tag`, `server_variable`, `server_client`, `web_tag`. |
| `tags[].icon` | string | Ícone. Pode vir `null`. |
| `tags[].repoFullName` | string | Repositório, no formato `owner/repo`. |
| `tags[].repoUrl` | string | Página do repositório no GitHub. |
| `tags[].hasReadme` | boolean | Se o repositório tinha README na última leitura. |
| `tags[].isActive` | boolean | Se a tag está ligada. |
| `tags[].blockedAt` | string (date-time) | Quando a Wascer bloqueou a tag. `null` se não está bloqueada. |
| `tags[].blockedReason` | string | Motivo do bloqueio. Pode vir `null`. |
| `tags[].likesCount` | integer | Curtidas. |
| `tags[].translations` | object[] | Descrições por idioma. |
| `tags[].translations[].locale` | string | Idioma. |
| `tags[].translations[].description` | string | Descrição. |
| `tags[].createdAt` | string (date-time) | Quando foi publicada. |
| `page` | integer | Página atual. |
| `perPage` | integer | Itens por página. |
| `total` | integer | Total de tags no filtro. |
| `totalPages` | integer | Total de páginas. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/partners/me/store/tags?status=blocked" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Editar uma tag

`PATCH /partners/me/store/tags/{id}` · Escrita (`write`) · só chave de agência

Altera a tag, liga ou desliga, ou troca o repositório. Sem o campo, nada muda.

- Precisa de pelo menos um campo que mude algo. `title` vazio é ignorado.
- `connectionId` e `repoId` vão juntos. A troca lê de novo no GitHub o nome, a branch padrão e o README.
- Tag bloqueada não troca de repositório. Ligar com `isActive` não tira o bloqueio da Wascer.
- `translations` grava por idioma: cada idioma enviado é criado ou substituído, `description: null` apaga aquele idioma e os outros ficam como estão.
- A resposta tem formato diferente da de [Publicar uma tag](#publicar-uma-tag): os dados do repositório vêm dentro de `origin`.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string | sim | ID da tag. |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `title` | string | não | Nome novo. Até 160 caracteres. |
| `icon` | string | não | Nome de um ícone Lucide, até 64 caracteres. `null` tira o ícone. |
| `isActive` | boolean | não | `false` desliga a tag; `true` liga. |
| `connectionId` | string | não | Conexão do repositório novo. Só junto com `repoId`. |
| `repoId` | integer | não | ID do repositório novo no GitHub. Só junto com `connectionId`. |
| `translations` | object[] | não | Descrições a criar, trocar ou apagar. |
| `translations[].locale` | string | sim | Idioma, sem repetir. Valores: `pt-BR`, `en`, `en-GB`, `de`, `hr`. |
| `translations[].description` | string | sim | Descrição, até 200 caracteres. `null` apaga o idioma. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (uuid) | ID da tag. |
| `title` | string | Nome da tag. |
| `type` | string | Tipo. Valores: `server_tag`, `server_variable`, `server_client`, `web_tag`. |
| `icon` | string | Ícone. Pode vir `null`. |
| `origin` | object | Repositório de onde a tag é baixada. |
| `origin.providerConnectionId` | string (uuid) | ID da conexão com o GitHub. |
| `origin.repoId` | integer | ID do repositório no GitHub. |
| `origin.repoFullName` | string | Repositório, no formato `owner/repo`. |
| `origin.repoDefaultBranch` | string | Branch padrão. |
| `origin.hasReadme` | boolean | Se o repositório tinha README na última leitura. |
| `origin.repoCheckedAt` | string (date-time) | Quando o repositório foi lido no GitHub. Pode vir `null`. |
| `publishedBy` | string (uuid) | ID do usuário que publicou. Não muda na edição. |
| `likesCount` | integer | Curtidas. |
| `isActive` | boolean | Se a tag está ligada. |
| `blockedAt` | string (date-time) | Quando a Wascer bloqueou a tag. `null` se não está bloqueada. |
| `blockedBy` | string (uuid) | Quem bloqueou. Pode vir `null`. |
| `blockedReason` | string | Motivo do bloqueio. Pode vir `null`. |
| `translations` | object[] | Descrições por idioma, já com a mudança. |
| `translations[].locale` | string | Idioma. |
| `translations[].description` | string | Descrição. |
| `publisherType` | string | Sempre `partner` nesta rota. |
| `partnerId` | string (uuid) | ID da agência. |
| `createdAt` | string (date-time) | Quando foi publicada. |
| `updatedAt` | string (date-time) | Última alteração. |
| `deletedAt` | string (date-time) | Sempre `null` aqui. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | `title` com mais de 160 caracteres ou `icon` malformado. |
| `400` | `NO_VALID_FIELDS` | Nenhum campo que mude algo. |
| `400` | `REPO_CHANGE_INCOMPLETE` | Veio `connectionId` sem `repoId`, ou o contrário. |
| `400` | `INVALID_LOCALE` | Idioma fora da lista. |
| `400` | `DUPLICATE_LOCALE` | Dois itens com o mesmo idioma. |
| `400` | `DESCRIPTION_TOO_LONG` | Descrição com mais de 200 caracteres. |
| `404` | `TAG_NOT_FOUND` | A tag não existe, foi excluída ou é de outra agência. Também quando a `connectionId` nova não é desta agência ou foi desconectada. |
| `404` | `REPO_NOT_ACCESSIBLE` | A conexão não enxerga o repositório novo. |
| `409` | `TAG_BLOCKED` | A tag está bloqueada e não pode trocar de repositório. |
| `409` | `GITHUB_REAUTH_REQUIRED` | O acesso ao GitHub venceu. Conecte o GitHub de novo. |
| `502` | `GITHUB_UNAVAILABLE` | O GitHub não respondeu. Nada foi gravado. |

**Exemplo**

```bash
curl -s -X PATCH "https://waster.sourei.com.br/partners/me/store/tags/$TAG_ID" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"isActive":false,"translations":[{"locale":"en","description":"Sends events to the Meta Conversions API."}]}'
```

### Excluir uma tag

`DELETE /partners/me/store/tags/{id}` · Escrita (`write`) · só chave de agência

Tira a tag do catálogo e da lista da agência.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string | sim | ID da tag. |

**Resposta `204`**: sem corpo; confira só o status.

**Erros**

| Status | Código | Quando |
|---|---|---|
| `404` | `TAG_NOT_FOUND` | A tag não existe, já foi excluída ou é de outra agência. |

**Exemplo**

```bash
curl -s -X DELETE "https://waster.sourei.com.br/partners/me/store/tags/$TAG_ID" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Desconectar o GitHub

`DELETE /partners/me/store/github/connections/{id}` · Escrita (`write`) · só chave de agência

Desconecta a conta do GitHub e desliga todas as tags publicadas por essa conexão. As tags ficam desligadas, não são apagadas.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string | sim | ID da conexão. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `deactivatedTags` | integer | Quantas tags foram desligadas. Pode ser `0`. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `404` | `CONNECTION_NOT_FOUND` | A conexão não existe, já foi desconectada ou é de outra agência. |

**Exemplo**

```bash
curl -s -X DELETE "https://waster.sourei.com.br/partners/me/store/github/connections/$CONNECTION_ID" \
  -H "Authorization: Bearer $WASCER_AGENCY_KEY" \
  -H "x-request-id: $(uuidgen)"
```

## Conta e pessoas

Dados da conta, alertas de uso e as pessoas que têm acesso à conta. Com chave de conta, as rotas agem na própria conta; com chave de agência e `x-workspace`, na conta do cliente da carteira.

Por chave, quem age é sempre o dono da conta (ou a agência, no cliente da carteira): os papéis `admin` e `member` dos convidados não se aplicam. Os e-mails e telefones de alerta só recebem avisos; não mudam o e-mail de login.

### Ver os dados da conta

`GET /user` · Leitura (`read`) · chave de conta ou de agência

Traz o cadastro da conta, o plano e a configuração dos alertas de uso, com os e-mails e telefones que recebem os avisos.

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (uuid) | ID da conta. |
| `email` | string | E-mail de login. |
| `name` | string | Nome. |
| `externalId` | integer | ID de cliente no sistema de cobrança. Pode vir `null`. |
| `autoUpgrade` | boolean | Se o upgrade automático de plano está ligado. |
| `isEnterprise` | boolean | Se a conta tem plano enterprise. |
| `notificationSettings` | object | Alertas de uso. |
| `notificationSettings.usageThresholds` | number[] | Alertas ligados. Valores: `70`, `85`, `95`, `100`. Veja [Configurar alertas de uso](#configurar-alertas-de-uso). |
| `notificationSettings.emailNotifications` | boolean | Se os avisos de 50% e 90% saem por e-mail. |
| `notificationSettings.smsNotifications` | boolean | Preferência de SMS. Hoje nenhum alerta sai por SMS. |
| `notificationSettings.wppNotifications` | boolean | Se o aviso de 100% também sai por WhatsApp. |
| `notificationSettings.emails` | object[] | E-mails de alerta. |
| `notificationSettings.emails[].email` | string | E-mail. |
| `notificationSettings.phones` | object[] | Telefones de alerta. |
| `notificationSettings.phones[].phoneNumber` | string | Número sem o código do país. |
| `notificationSettings.phones[].countryCode` | string | Código do país, como `+55`. |
| `notificationSettings.phones[].fullPhoneNumber` | string | Número completo, como `+5511987654321`. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/user" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Ver a identidade da conta

`GET /users/me` · Leitura (`read`) · só chave de conta

Traz quem é a conta e, se ela faz parte da equipe de uma agência, o vínculo com a agência. Chave de agência recebe `403`.

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (uuid) | ID da conta. |
| `email` | string | E-mail de login. |
| `name` | string | Nome. |
| `externalId` | integer | ID de cliente no sistema de cobrança. `null` enquanto não existir. |
| `affiliateId` | integer | ID de afiliado da própria conta no programa de indicação. Pode vir `null`. |
| `agency` | object | Vínculo com uma agência. `null` quando a conta não é de nenhuma equipe de agência. |
| `agency.partnerId` | string (uuid) | ID da agência. |
| `agency.teamId` | string (uuid) | ID da equipe da agência. |
| `agency.role` | string | Papel na equipe da agência. Valores: `owner`, `admin`, `member`. |
| `agency.affiliateId` | integer | ID de afiliado da agência. Só vem para `owner`; nos outros papéis, `null`. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `401` | `ME_USER_NOT_FOUND` | A conta não existe mais. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/users/me" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Configurar alertas de uso

`PUT /user/notifications` · Escrita (`write`) · chave de conta ou de agência

Liga e desliga os avisos de consumo do limite de requisições do mês. Os avisos saem em 50%, 90% e 100% do limite e vão para os [e-mails de alerta](#adicionar-e-mail-de-alerta).

- Cada campo é independente: sem o campo, nada muda.
- O aviso de 100% sai sempre que o upgrade automático está desligado, mesmo com `emailNotifications` em `false`. Com o upgrade automático ligado, quem avisa é o e-mail do próprio upgrade.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `usageThresholds` | number[] | não | Lista completa dos alertas ligados; substitui a anterior. `70` liga o aviso de 50% e `85`, o de 90%. Valores aceitos: `70`, `85`, `95`, `100`; `95` e `100` não mudam nada hoje. |
| `emailNotifications` | boolean | não | Liga os avisos de 50% e 90% por e-mail. |
| `wppNotifications` | boolean | não | Manda também o aviso de 100% por WhatsApp, para os [telefones de alerta](#adicionar-telefone-de-alerta). |
| `smsNotifications` | boolean | não | Preferência de SMS. Hoje nenhum alerta sai por SMS. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `usageThresholds` | number[] | Alertas ligados: a lista enviada ou, sem o campo, a que já estava. |
| `emailNotifications` | boolean | Se os avisos de 50% e 90% saem por e-mail. |
| `smsNotifications` | boolean | Preferência de SMS. |
| `wppNotifications` | boolean | Se o aviso de 100% também sai por WhatsApp. |
| `emails` | object[] | E-mails de alerta, cada um com `email`. |
| `phones` | object[] | Telefones de alerta, cada um com `phoneNumber`, `countryCode` e `fullPhoneNumber`. |

**Exemplo**

```bash
curl -s -X PUT "https://waster.sourei.com.br/user/notifications" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"usageThresholds":[70,85],"emailNotifications":true,"wppNotifications":false}'
```

### Adicionar e-mail de alerta

`POST /user/email` · Escrita (`write`) · chave de conta ou de agência

Inclui um e-mail na lista que recebe os avisos de uso. Ele passa a receber a partir do próximo aviso.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `email` | string | sim | E-mail que vai receber os avisos. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `email` | string | E-mail incluído. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | O e-mail já está na lista. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/user/email" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"email":"financeiro@sualoja.com.br"}'
```

### Remover e-mail de alerta

`DELETE /user/email` · Escrita (`write`) · chave de conta ou de agência

Tira o e-mail da lista de avisos. O e-mail vai no corpo.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `email` | string | sim | E-mail a remover, igual ao que está na lista. |

**Resposta `204`**

Sem corpo.

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Faltou `email`, ou o e-mail não está na lista. |

**Exemplo**

```bash
curl -s -X DELETE "https://waster.sourei.com.br/user/email" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"email":"financeiro@sualoja.com.br"}'
```

### Adicionar telefone de alerta

`POST /user/phone` · Escrita (`write`) · chave de conta ou de agência

Inclui um telefone na lista de avisos. Ele recebe o aviso de 100% por WhatsApp quando `wppNotifications` está ligado em [Configurar alertas de uso](#configurar-alertas-de-uso).

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `phoneNumber` | string | sim | Número com DDD, só dígitos e sem o código do país, como `11987654321`. |
| `countryCode` | string | não | Código do país com `+`. Padrão: `+55`. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `phoneNumber` | string | Número sem o código do país. |
| `countryCode` | string | Código do país. |
| `fullPhoneNumber` | string | Número completo, usado para remover. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | O número já está na lista. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/user/phone" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"11987654321","countryCode":"+55"}'
```

### Remover telefone de alerta

`DELETE /user/phone` · Escrita (`write`) · chave de conta ou de agência

Tira o telefone da lista de avisos. O número vai no corpo.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `fullPhoneNumber` | string | sim | Número completo, com o código do país, como `+5511987654321` (o `fullPhoneNumber` da lista). |

**Resposta `204`**

Sem corpo.

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Faltou `fullPhoneNumber`, ou o número não está na lista. |

**Exemplo**

```bash
curl -s -X DELETE "https://waster.sourei.com.br/user/phone" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"fullPhoneNumber":"+5511987654321"}'
```

### Listar pessoas com acesso

`GET /user/workspaces/members` · Leitura (`read`) · chave de conta ou de agência

Lista as pessoas convidadas que têm acesso à conta, com o papel de cada uma, e a agência que opera a conta, se houver. O dono não entra na lista.

- `member` opera os containers e lê o faturamento; `admin` também mexe no faturamento e gerencia pessoas.

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `members` | object[] | Pessoas com acesso, da que entrou por último para a primeira. |
| `members[].id` | string (uuid) | ID da pessoa, usado para trocar o papel e remover. |
| `members[].email` | string | E-mail. |
| `members[].name` | string | Nome. |
| `members[].externalId` | integer | ID de cliente no sistema de cobrança. Pode vir `null`. |
| `members[].joinedAt` | string (date-time) | Quando ganhou acesso. |
| `members[].role` | string | Papel na conta. Valores: `admin`, `member`. |
| `total` | integer | Total de pessoas. |
| `agency` | object | Agência que opera a conta. `null` quando não há. |
| `agency.teamId` | string (uuid) | ID da equipe da agência. |
| `agency.name` | string | Nome da agência. |
| `viewer` | object | Como a chave vê a conta. |
| `viewer.role` | string | `owner` com chave de conta; `admin` com chave de agência. |
| `viewer.viaAgency` | boolean | `true` com chave de agência. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/user/workspaces/members" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Trocar o papel de uma pessoa

`PATCH /user/workspaces/{memberId}/role` · Escrita (`write`) · chave de conta ou de agência

Troca uma pessoa convidada entre `admin` e `member`. Convites pendentes para essa pessoa nesta conta são cancelados.

- Por chave, só dá para passar alguém para `member`. Dar o papel `admin` é só pelo painel.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `memberId` | caminho | string | sim | ID da pessoa (o `id` de [Listar pessoas com acesso](#listar-pessoas-com-acesso)). |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `role` | string | sim | Papel novo. Valores: `admin`, `member`. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | ID da pessoa. |
| `role` | string | Papel depois da troca. Valores: `admin`, `member`. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | `role` ausente ou diferente de `admin` e `member`. |
| `403` | `API_KEY_ROLE_FORBIDDEN` | `role` é `admin`: chave não dá esse papel. |
| `404` |  | A pessoa não tem acesso a esta conta. |

**Exemplo**

```bash
curl -s -X PATCH "https://waster.sourei.com.br/user/workspaces/$MEMBER_ID/role" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"role":"member"}'
```

### Remover o acesso de uma pessoa

`DELETE /user/workspaces/{memberId}` · Escrita (`write`) · chave de conta ou de agência

Tira o acesso da pessoa à conta na hora. Convites pendentes para ela nesta conta são cancelados, e ela recebe um aviso no painel.

- O dono não pode ser removido. A agência não sai por aqui.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `memberId` | caminho | string | sim | ID da pessoa. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `removed` | boolean | Sempre `true` quando deu certo. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Tentou remover o dono da conta. |
| `404` |  | A pessoa não tem acesso a esta conta. |

**Exemplo**

```bash
curl -s -X DELETE "https://waster.sourei.com.br/user/workspaces/$MEMBER_ID" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Convidar uma pessoa

`POST /user/invites` · Escrita (`write`) · chave de conta ou de agência

Convida um e-mail para ter acesso à conta, com um papel. A pessoa recebe o convite por e-mail e aceita no painel. O convite vale 48 horas.

- Quem já tem acesso não recebe convite novo: troque o papel em [Trocar o papel de uma pessoa](#trocar-o-papel-de-uma-pessoa).
- Um convite pendente vencido para o mesmo e-mail é cancelado e substituído.
- Por chave, o convite é sempre `member`. Convidar com o papel `admin` é só pelo painel.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `email` | string | sim | E-mail de quem vai ser convidado. |
| `role` | string | não | Papel ao aceitar. Por chave, só `member`, que é o padrão. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (uuid) | ID do convite. |
| `email` | string | E-mail convidado, em minúsculas. |
| `role` | string | Papel ao aceitar: `member`. |
| `expiresAt` | string (date-time) | Quando o convite vence. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Faltou `email`, `role` inválido, ou o e-mail é o do dono da conta. |
| `403` | `API_KEY_ROLE_FORBIDDEN` | `role` é `admin`: chave não dá esse papel. |
| `409` |  | A pessoa já tem acesso, ou já há um convite pendente para este e-mail. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/user/invites" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@sualoja.com.br","role":"member"}'
```

### Listar convites de pessoas

`GET /user/invites` · Leitura (`read`) · chave de conta ou de agência

Lista os convites da conta, do mais recente para o mais antigo. Convites cancelados não aparecem.

- A resposta traz o token de cada convite: trate como segredo.

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `invitations` | object[] | Convites. |
| `invitations[].id` | string (uuid) | ID do convite. |
| `invitations[].email` | string | E-mail convidado. |
| `invitations[].status` | string | Situação: `pending`, `accepted` ou `expired`. Um `pending` com `expiresAt` no passado já venceu. |
| `invitations[].role` | string | Papel ao aceitar. Valores: `admin`, `member`. |
| `invitations[].token` | string | Token do link de aceite enviado por e-mail. |
| `invitations[].expiresAt` | string (date-time) | Quando vence. |
| `invitations[].createdAt` | string (date-time) | Quando foi criado. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/user/invites" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Reenviar convite de pessoa

`POST /user/invites/{id}/resend` · Escrita (`write`) · chave de conta ou de agência

Renova a validade do convite por mais 48 horas e manda o e-mail de novo, com o mesmo link. Só vale para convite `pending`; um convite `expired` não volta: crie outro.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string | sim | ID do convite (de [Listar convites de pessoas](#listar-convites-de-pessoas)). |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (uuid) | ID do convite. |
| `email` | string | E-mail convidado. |
| `expiresAt` | string (date-time) | Nova data de vencimento. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `404` |  | Convite não encontrado. |
| `409` |  | O convite não está mais `pending`. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/user/invites/$INVITE_ID/resend" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Cancelar convite de pessoa

`DELETE /user/invites/{id}` · Escrita (`write`) · chave de conta ou de agência

Cancela o convite e o link deixa de funcionar. Se o convite já tinha sido aceito, a pessoa também perde o acesso à conta.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string | sim | ID do convite. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (uuid) | ID do convite. |
| `revoked` | boolean | Sempre `true` quando deu certo. |
| `accessRevoked` | boolean | `true` quando o convite já estava aceito e o acesso da pessoa foi cortado. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `404` |  | Convite não encontrado. |

**Exemplo**

```bash
curl -s -X DELETE "https://waster.sourei.com.br/user/invites/$INVITE_ID" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

## Suporte

Tickets de suporte da conta e o registro de atividade dela. Com chave de agência, mande `x-workspace`: o ticket e as respostas saem no nome e no e-mail do dono da conta do cliente.

Para anexar, suba cada imagem em [Anexar uma imagem](#anexar-uma-imagem) e mande os ids em `attachmentIds` ao abrir ou responder o ticket. Pela API, só imagem: PNG, JPEG ou WEBP.

### Listar tickets

`GET /tickets` · Leitura (`read`) · chave de conta ou de agência

Lista os tickets da conta, do atualizado mais recentemente para o mais antigo.

- Situações: `Syncing` (gravado, ainda indo para o suporte), `SyncFailed` (não chegou ao suporte), `Open` (aberto), `Answered` (o suporte respondeu), `Customer-Reply` (a conta respondeu e espera o suporte) e `Closed` (fechado).

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `status` | query | string | não | Filtra pela situação. Sem o parâmetro ou com `all`, traz todos. Valores: `Syncing`, `SyncFailed`, `Open`, `Answered`, `Customer-Reply`, `Closed`, `all`. |
| `limit` | query | number | não | Itens por página. Padrão 25. |
| `page` | query | number | não | Página. Padrão 1. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `tickets` | object[] | Tickets da página. |
| `tickets[].id` | string (uuid) | ID do ticket. |
| `tickets[].userId` | string (uuid) | ID do dono da conta. |
| `tickets[].requesterEmail` | string | E-mail de quem abriu. Pode vir `null`. |
| `tickets[].requesterName` | string | Nome de quem abriu. Pode vir `null`. |
| `tickets[].subject` | string | Assunto. |
| `tickets[].message` | string | Texto da abertura. |
| `tickets[].priority` | string | Prioridade. |
| `tickets[].status` | string | Situação. Valores: `Syncing`, `SyncFailed`, `Open`, `Answered`, `Customer-Reply`, `Closed`. |
| `tickets[].createdAt` | string (date-time) | Quando foi aberto. |
| `tickets[].updatedAt` | string (date-time) | Última mudança. |
| `total` | integer | Total de tickets no filtro. |
| `page` | integer | Página atual. |
| `limit` | integer | Itens por página. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/tickets?status=Answered" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Anexar uma imagem

`POST /tickets/attachments` · Escrita (`write`) · chave de conta ou de agência

Sobe uma imagem para anexar a um ticket. Mande como `multipart/form-data`, no campo `file`, uma imagem por chamada. A resposta traz o `id` do anexo: use em `attachmentIds` ao [abrir](#abrir-um-ticket) ou [responder](#responder-um-ticket) um ticket.

- PNG, JPEG ou WEBP, até 2 MB e 4096 × 4096 pixels. Até 3 por mensagem.
- A API confere o conteúdo, não só a extensão: o tipo do arquivo, a extensão do nome e os bytes têm de dizer a mesma coisa.
- A imagem é gravada de novo, sem metadados (EXIF, localização). O nome do arquivo aparece no ticket limpo, com até 100 caracteres.
- O `id` vale por 24 horas, só para a mesma conta e para uma mensagem. Com chave de agência, mande o mesmo `x-workspace` aqui e no ticket.

**Corpo** (`multipart/form-data`)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `file` | arquivo | sim | A imagem. |

**Resposta `201`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (uuid) | ID do anexo. Vai em `attachmentIds`. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` | `FILE_REQUIRED` | Sem imagem no campo `file`, ou mais de uma. |
| `413` | `FILE_TOO_LARGE` | Mais de 2 MB, mais de 4096 × 4096 pixels, ou mais de 4 MB depois de regravada. |
| `415` | `FILE_TYPE_NOT_ALLOWED` | Não é PNG, JPEG ou WEBP, ou o conteúdo não bate com o tipo e a extensão. |
| `422` | `FILE_UNSAFE` | A imagem não abre (arquivo truncado ou corrompido). |
| `502` | `STORAGE_UNAVAILABLE` | O serviço de arquivos não respondeu. Nada foi gravado; tente de novo. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/tickets/attachments" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -F "file=@print.png"
```

### Abrir um ticket

`POST /tickets` · Escrita (`write`) · chave de conta ou de agência

Abre um ticket de suporte. O envio ao suporte é assíncrono: a resposta traz o ticket, em geral em `Syncing`, e ele passa a `Open` quando chega lá. Acompanhe em [Ver um ticket](#ver-um-ticket).

- Se vier `400` dizendo que o ticket não foi enviado ao suporte, ele já existe em `SyncFailed`. Procure em [Listar tickets](#listar-tickets) com `status=SyncFailed` antes de abrir outro.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `subject` | string | sim | Assunto. |
| `message` | string | sim | Texto do pedido. |
| `attachmentIds` | string[] | não | Até 3 ids de [Anexar uma imagem](#anexar-uma-imagem), da mesma conta, de menos de 24 horas e ainda não usados. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (uuid) | ID do ticket. |
| `userId` | string (uuid) | ID do dono da conta. |
| `requesterEmail` | string | E-mail do dono da conta. |
| `requesterName` | string | Nome do dono da conta. |
| `subject` | string | Assunto. |
| `message` | string | Texto da abertura. |
| `priority` | string | Prioridade. Pela API, sempre `Medium`. |
| `status` | string | Situação: `Syncing`, ou `Open` quando o ticket não depende de envio. |
| `createdAt` | string (date-time) | Quando foi aberto. |
| `updatedAt` | string (date-time) | Última mudança. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | `subject` ou `message` vazio. |
| `400` |  | O ticket foi gravado, mas não chegou ao suporte. Ele fica em `SyncFailed`. |
| `400` | `INVALID_ATTACHMENT_IDS` | `attachmentIds` não é uma lista de ids. |
| `400` | `TOO_MANY_ATTACHMENTS` | Mais de 3 imagens. |
| `400` | `ATTACHMENT_NOT_FOUND` | Um id não existe, é de outra conta, tem mais de 24 horas ou já está em outra mensagem. Nada é gravado. |
| `400` | `ATTACHMENT_LINK_NOT_ALLOWED` | O corpo trouxe `attachments` com link. Pela API, anexe só com `attachmentIds`. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/tickets" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"subject":"Container sem receber eventos","message":"Desde ontem às 18h o container loja-01 não recebe eventos.","attachmentIds":["'"$ATTACHMENT_ID"'"]}'
```

### Ver um ticket

`GET /tickets/{ticketId}` · Leitura (`read`) · chave de conta ou de agência

Traz o ticket com a conversa, os anexos e a referência no sistema de suporte.

- `providers` vem vazio enquanto o ticket está em `Syncing` ou `SyncFailed`.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `ticketId` | caminho | string | sim | ID do ticket. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (uuid) | ID do ticket. |
| `userId` | string (uuid) | ID do dono da conta. |
| `requesterEmail` | string | E-mail de quem abriu. Pode vir `null`. |
| `requesterName` | string | Nome de quem abriu. Pode vir `null`. |
| `subject` | string | Assunto. |
| `message` | string | Texto da abertura. |
| `priority` | string | Prioridade. |
| `status` | string | Situação. Valores: `Syncing`, `SyncFailed`, `Open`, `Answered`, `Customer-Reply`, `Closed`. |
| `createdAt` | string (date-time) | Quando foi aberto. |
| `updatedAt` | string (date-time) | Última mudança. |
| `comments` | object[] | Respostas, da mais antiga para a mais nova. |
| `comments[].id` | string (uuid) | ID da resposta. |
| `comments[].ticketId` | string (uuid) | ID do ticket. |
| `comments[].body` | string | Texto. |
| `comments[].isAgent` | boolean | `true` se veio do suporte; `false` se veio da conta. |
| `comments[].authorName` | string | Nome de quem escreveu. Pode vir `null`. |
| `comments[].authorEmail` | string | E-mail de quem escreveu. Pode vir `null`. |
| `comments[].source` | string | De onde veio. `wascer` quando saiu da conta (painel ou API). |
| `comments[].externalId` | string | ID da resposta no sistema de suporte. Pode vir `null`. |
| `comments[].createdAt` | string (date-time) | Quando foi escrita. |
| `comments[].attachments` | object[] | Anexos da resposta, no mesmo formato de `attachments`. |
| `attachments` | object[] | Anexos da abertura. |
| `attachments[].id` | string (uuid) | ID do anexo. |
| `attachments[].externalFileId` | string | ID do arquivo no serviço de arquivos. Pode vir `null`. |
| `attachments[].fileName` | string | Nome do arquivo. |
| `attachments[].downloadUrl` | string | Endereço para baixar. Pode vir `null`. |
| `attachments[].createdAt` | string (date-time) | Quando foi anexado. |
| `providers` | object[] | Onde o ticket está no sistema de suporte. A referência atual vem primeiro. |
| `providers[].id` | string (uuid) | ID da referência. |
| `providers[].ticketId` | string (uuid) | ID do ticket. |
| `providers[].provider` | string | Sistema de suporte. Valores: `zendesk`, `whmcs`, `chatwoot`. |
| `providers[].externalId` | string | ID do ticket no sistema de suporte. |
| `providers[].externalRef` | string | Referência legível no sistema de suporte. Pode vir `null`. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | O ticket não existe ou é de outra conta. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/tickets/$TICKET_ID" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Responder um ticket

`POST /tickets/{ticketId}/comments` · Escrita (`write`) · chave de conta ou de agência

Manda uma resposta da conta no ticket. A resposta segue para o suporte, e o ticket passa a `Customer-Reply`; em `Syncing` ou `SyncFailed`, a situação não muda.

- Ticket `Closed` não aceita resposta. Abra outro.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `ticketId` | caminho | string | sim | ID do ticket. |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `message` | string | sim | Texto da resposta. |
| `attachmentIds` | string[] | não | Até 3 ids de [Anexar uma imagem](#anexar-uma-imagem), da mesma conta, de menos de 24 horas e ainda não usados. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (uuid) | ID da resposta. |
| `ticketId` | string (uuid) | ID do ticket. |
| `body` | string | Texto. |
| `isAgent` | boolean | Sempre `false`: a resposta é da conta. |
| `authorName` | string | Nome do dono da conta. Pode vir `null`. |
| `authorEmail` | string | E-mail do dono da conta. Pode vir `null`. |
| `source` | string | Sempre `wascer`. |
| `externalId` | string | ID no sistema de suporte. `null` nesta resposta. |
| `createdAt` | string (date-time) | Quando foi gravada. |
| `attachments` | object[] | Lista vazia nesta resposta. As imagens de `attachmentIds` aparecem em [Ver um ticket](#ver-um-ticket). |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | `message` vazio. |
| `400` |  | O ticket não existe ou é de outra conta. |
| `400` |  | O ticket está `Closed`. |
| `400` | `INVALID_ATTACHMENT_IDS` | `attachmentIds` não é uma lista de ids. |
| `400` | `TOO_MANY_ATTACHMENTS` | Mais de 3 imagens. |
| `400` | `ATTACHMENT_NOT_FOUND` | Um id não existe, é de outra conta, tem mais de 24 horas ou já está em outra mensagem. Nada é gravado. |
| `400` | `ATTACHMENT_LINK_NOT_ALLOWED` | O corpo trouxe `attachments` com link. Pela API, anexe só com `attachmentIds`. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/tickets/$TICKET_ID/comments" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"message":"Voltou a funcionar depois das 9h. Obrigado."}'
```

### Ver o registro de atividade

`GET /advisory/workspace-audit-logs` · Leitura (`read`) · chave de conta ou de agência

Lista as alterações feitas na conta, da mais recente para a mais antiga, com quem fez e por qual acesso. Entram as escritas (`POST`, `PUT`, `PATCH`, `DELETE`) que deram certo feitas pela chave de conta, por membros da conta ou por uma agência. Leituras não entram.

- Com chave de agência, `actorUserId` é quem criou a chave, e `details.apiKey` identifica a chave usada.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `startDate` | query | string | não | Início do período, em ISO 8601, como `2026-12-01T00:00:00Z`. |
| `endDate` | query | string | não | Fim do período, em ISO 8601. |
| `accessType` | query | string | não | Tipo de acesso: `owner` (o dono, inclusive pela chave de conta), `member` (membro da conta) ou `advisor` (agência). |
| `method` | query | string | não | Método HTTP. Valores: `POST`, `PUT`, `PATCH`, `DELETE`. |
| `limit` | query | number | não | Itens por página. Padrão 20. |
| `page` | query | number | não | Página. Padrão 1. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `data` | object[] | Registros da página. |
| `data[].id` | string (uuid) | ID do registro. |
| `data[].actorUserId` | string (uuid) | ID do usuário que fez a alteração. |
| `data[].targetUserId` | string (uuid) | ID do dono da conta. |
| `data[].accessType` | string | Tipo de acesso. Valores: `owner`, `member`, `advisor`, `none`. |
| `data[].action` | string | Método e caminho, como `POST /createContainer`. |
| `data[].method` | string | Método HTTP. |
| `data[].path` | string | Caminho chamado. |
| `data[].details` | object | Mais contexto: o status HTTP (`httpStatus`), os e-mails envolvidos e, quando houve, a agência (`advisorContext`) e a chave (`apiKey`). Pode vir `null`. |
| `data[].createdAt` | string (date-time) | Quando aconteceu. |
| `pagination` | object | Paginação. |
| `pagination.page` | integer | Página atual. |
| `pagination.limit` | integer | Itens por página. |
| `pagination.total` | integer | Total de registros no filtro. |
| `pagination.totalPages` | integer | Total de páginas. |
| `pagination.hasNextPage` | boolean | Se existe página depois desta. |
| `pagination.hasPrevPage` | boolean | Se existe página antes desta. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/advisory/workspace-audit-logs?accessType=advisor&limit=50" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

## Templates e integrações

O catálogo de tags reúne templates de tag, variável e client para o GTM, publicados pela Wascer e por agências. Cada tag aponta para um repositório no GitHub. O zip do repositório sai em `GET /store/tags/{id}/download` (o `downloadPath` de cada item): essa rota é pública e não pede chave. O catálogo é de cada pessoa: as rotas dele aceitam só chave de conta (`wc_us_`), e chave de agência recebe `403`.

Uma integração é uma plataforma parceira com uma conta GTM própria, um conjunto de templates WEB e SERVER e um limite de serviços por conta. Depois de ativar a integração, você cria serviços GTM: cada serviço cria, na conta GTM da integração, um container WEB por template WEB escolhido e um container SERVER, aplica os templates, publica e sobe um servidor sGTM hospedado pela Wascer.

Criar e excluir um serviço são pedidos assíncronos. Acompanhar o provisionamento em tempo real é só pelo painel; pela API, consulte [Ver um serviço GTM](#ver-um-servico-gtm) até o `status` sair de `provisioning`.

### Listar o catálogo de tags

`GET /store/tags` · Leitura (`read`) · só chave de conta

Lista as tags visíveis do catálogo: ativas, não bloqueadas e não excluídas, da Wascer e das agências juntas.

- Valor inválido em `type`, `publisher`, `sortBy` ou `locale` não dá erro: o filtro é ignorado ou cai no padrão.
- Página depois da última volta vazia e com `total: 0`.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `page` | query | number | não | Página, a partir de 1. Padrão: 1. |
| `perPage` | query | number | não | Itens por página. Padrão: 20. Máximo: 100. |
| `search` | query | string | não | Trecho do título, sem diferenciar maiúsculas. Até 200 caracteres. |
| `type` | query | string | não | Tipo da tag. Valores: `server_tag`, `server_variable`, `server_client`, `web_tag`. |
| `publisher` | query | string | não | Quem publicou. Valores: `official` (Wascer), `partner` (agência). |
| `partnerId` | query | string | não | Só as tags desta agência. |
| `sortBy` | query | string | não | Ordem. `recent` (mais novas primeiro, padrão) ou `likes` (mais curtidas primeiro). |
| `locale` | query | string | não | Idioma da descrição. Padrão: `pt-BR`. Valores: `pt-BR`, `en`, `en-GB`, `de`, `hr`. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `tags` | object[] | As tags da página. |
| `tags[].id` | string (uuid) | ID da tag. |
| `tags[].title` | string | Título. |
| `tags[].type` | string | Tipo: `server_tag`, `server_variable`, `server_client` ou `web_tag`. |
| `tags[].category` | string | Categoria derivada do tipo: `tag`, `variable`, `client` ou `web_tag`. |
| `tags[].icon` | string | Nome do ícone. Pode vir `null`. |
| `tags[].repoFullName` | string | Repositório no GitHub, como `dono/repo`. |
| `tags[].repoUrl` | string | Endereço do repositório no GitHub. |
| `tags[].downloadPath` | string | Caminho do zip na API da Wascer: `/store/tags/{id}/download`. |
| `tags[].hasDocs` | boolean | Se o repositório tem README. |
| `tags[].description` | string | Descrição no idioma pedido; sem ela, em `pt-BR`. `null` se não houver nenhuma. |
| `tags[].descriptionLocale` | string | Idioma da descrição que veio. `null` sem descrição. |
| `tags[].requestedLocale` | string | Idioma pedido. |
| `tags[].publisherType` | string | `official` (Wascer) ou `partner` (agência). |
| `tags[].partner` | object | Agência que publicou. `null` nas tags da Wascer. |
| `tags[].partner.id` | string | ID da agência. |
| `tags[].partner.name` | string | Razão social da agência. Pode vir `null`. |
| `tags[].likesCount` | number | Total de curtidas. |
| `tags[].likedByMe` | boolean | Se a conta da chave curtiu. |
| `tags[].createdAt` | string (date-time) | Quando foi publicada. |
| `page` | number | Página atual. |
| `perPage` | number | Itens por página. |
| `total` | number | Total de tags com estes filtros. |
| `totalPages` | number | Total de páginas. `0` quando não há tags. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/store/tags?type=server_tag&sortBy=likes&perPage=50" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Curtir uma tag

`POST /store/tags/{id}/like` · Escrita (`write`) · só chave de conta

Registra a curtida da conta na tag e devolve a contagem já atualizada. Curtir de novo não dá erro: devolve o estado atual.


**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string (uuid) | sim | ID da tag (o `id` do catálogo). |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `liked` | boolean | Sempre `true`. |
| `likesCount` | number | Total de curtidas da tag. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | `id` não é um UUID. |
| `404` | `TAG_NOT_FOUND` | A tag não existe, está inativa, bloqueada ou excluída. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/store/tags/$TAG_ID/like" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Descurtir uma tag

`DELETE /store/tags/{id}/like` · Escrita (`write`) · só chave de conta

Tira a curtida da conta e devolve a contagem já atualizada. Sem curtida antes, nada muda e a resposta é a mesma.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string (uuid) | sim | ID da tag. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `liked` | boolean | Sempre `false`. |
| `likesCount` | number | Total de curtidas da tag. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | `id` não é um UUID. |
| `404` | `TAG_NOT_FOUND` | A tag não existe, está inativa, bloqueada ou excluída. |

**Exemplo**

```bash
curl -s -X DELETE "https://waster.sourei.com.br/store/tags/$TAG_ID/like" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Ler o README de uma tag

`GET /store/tags/{id}/readme` · Leitura (`read`) · só chave de conta

Traz o README do repositório da tag, lido na hora no GitHub. O conteúdo vem em markdown, em texto UTF-8, sem converter para HTML.

- Use quando `hasDocs` for `true`. Tag sem README responde `404` com `README_NOT_FOUND`.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string (uuid) | sim | ID da tag. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `content` | string | Conteúdo do README, em markdown. |
| `path` | string | Caminho do arquivo no repositório, como `README.md`. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | `id` não é um UUID. |
| `404` | `TAG_NOT_FOUND` | A tag não existe, está inativa, bloqueada ou excluída. |
| `404` | `README_NOT_FOUND` | A tag existe, mas o repositório não tem README ou não pode ser lido. |
| `409` | `GITHUB_REAUTH_REQUIRED` | Quem publicou a tag precisa reconectar o GitHub. |
| `502` | `GITHUB_UNAVAILABLE` | O GitHub não respondeu. Tente de novo mais tarde. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/store/tags/$TAG_ID/readme" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Listar integrações

`GET /integrations` · Leitura (`read`) · chave de conta ou de agência

Lista as integrações disponíveis, em ordem de nome, e diz quais a conta já ativou.

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `integrations` | object[] | As integrações. |
| `integrations[].id` | string (uuid) | ID da integração. |
| `integrations[].name` | string | Nome. |
| `integrations[].description` | string | Descrição. Pode vir `null`. |
| `integrations[].logoUrl` | string | Endereço do logo. Pode vir `null`. |
| `integrations[].activated` | boolean | Se a conta já ativou a integração. |
| `integrations[].serviceLimit` | number | Quantos serviços ativos ou em provisionamento a conta pode ter nesta integração. `null` se não ativou ou se não há limite. |
| `integrations[].syncVariables` | boolean | Se, ao editar uma variável, o valor vai também para os outros containers do serviço que têm uma variável com o mesmo nome. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/integrations" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Listar templates da integração

`GET /integrations/{id}/templates` · Leitura (`read`) · chave de conta ou de agência

Traz os templates ativos da integração, separados em WEB e SERVER. Os IDs WEB são os que você escolhe em [Criar serviço GTM](#criar-servico-gtm).

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string (uuid) | sim | ID da integração. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `web` | object[] | Templates WEB. |
| `web[].id` | string (uuid) | ID do template. |
| `web[].slug` | string | Nome curto do template. |
| `web[].type` | string | Sempre `WEB`. |
| `web[].trackedVariables` | object[] | Variáveis que você preenche depois de criar o serviço. |
| `web[].trackedVariables[].name` | string | Nome da variável no GTM. |
| `web[].trackedVariables[].displayName` | string | Nome para exibir. |
| `web[].trackedVariables[].description` | string | Descrição. Só vem quando existe. |
| `server` | object[] | Templates SERVER, com os mesmos campos. `type` é sempre `SERVER`. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | A integração não existe, está inativa ou o `id` é inválido. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/integrations/$INTEGRATION_ID/templates" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Ativar integração

`POST /integrations/{id}/activate` · Escrita (`write`) · chave de conta ou de agência

Ativa a integração na conta. O limite de serviços da integração passa a valer para a conta. Sem ativar, a conta não cria serviços nela.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string (uuid) | sim | ID da integração. |

**Resposta `201`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (uuid) | ID da ativação. |
| `integrationId` | string (uuid) | ID da integração. |
| `integrationName` | string | Nome da integração. |
| `serviceLimit` | number | Limite de serviços ativos ou em provisionamento. `null` sem limite. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | A integração não existe, está inativa, o `id` é inválido ou a conta já ativou. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/integrations/$INTEGRATION_ID/activate" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Listar serviços GTM

`GET /checkout-gtm/services` · Leitura (`read`) · chave de conta ou de agência

Lista os serviços GTM da conta, dos mais novos para os mais antigos. Sem `status`, traz só os serviços em `active`, `provisioning` e `error`.

- A listagem não traz o `containerId` de cada container nem as variáveis. Para isso, use [Ver um serviço GTM](#ver-um-servico-gtm).

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `page` | query | number | não | Página, a partir de 1. Padrão: 1. |
| `perPage` | query | number | não | Itens por página. Padrão: 10. Máximo: 100. |
| `status` | query | string | não | Só serviços neste status. Valores: `provisioning`, `active`, `error`, `suspended`, `deleting`, `deleted`. |
| `integrationId` | query | string (uuid) | não | Só serviços desta integração. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `data` | object[] | Os serviços da página. |
| `data[].id` | string (uuid) | ID do serviço. |
| `data[].integrationId` | string (uuid) | ID da integração. |
| `data[].status` | string | `provisioning`, `active`, `error`, `suspended`, `deleting` ou `deleted`. |
| `data[].containers` | object[] | Containers GTM do serviço. |
| `data[].containers[].id` | string (uuid) | ID do registro do container na Wascer. |
| `data[].containers[].containerType` | string | `WEB` ou `SERVER`. |
| `data[].containers[].templateSlug` | string | Template aplicado. Pode vir `null`. |
| `data[].containers[].publicContainerId` | string | ID público do container no GTM, como `GTM-XXXXXXX`. `null` enquanto não foi criado. |
| `data[].containers[].gtmServerUrl` | string | Endereço do servidor sGTM. Só no container `SERVER` de um serviço ativo; nos outros casos, `null`. |
| `data[].provisionedAt` | string (date-time) | Quando o serviço ficou pronto. `null` antes disso. |
| `pagination` | object | Paginação. |
| `pagination.total` | number | Total de serviços. |
| `pagination.page` | number | Página atual. |
| `pagination.perPage` | number | Itens por página. |
| `pagination.totalPages` | number | Total de páginas. |
| `pagination.hasNextPage` | boolean | Se existe página depois desta. |
| `pagination.hasPreviousPage` | boolean | Se existe página antes desta. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/checkout-gtm/services?status=active&perPage=50" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Criar serviço GTM

`POST /checkout-gtm/services` · Escrita (`write`) · chave de conta ou de agência

Pede um serviço GTM numa integração já ativada. A resposta `202` diz que o pedido foi aceito; o provisionamento leva cerca de um minuto. Consulte [Ver um serviço GTM](#ver-um-servico-gtm) até o `status` virar `active` ou `error`.

- A conta precisa de um plano ativo e não suspenso.
- O container SERVER usa o template SERVER da integração; você só escolhe os WEB.
- Serviços em `active` e `provisioning` contam para o limite da integração.
- Sem `webhook_url`, vale o webhook cadastrado na conta, se houver.

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `integration_id` | string (uuid) | sim | ID da integração. |
| `template_web_ids` | string[] | sim | IDs dos templates WEB (de [Listar templates da integração](#listar-templates-da-integracao)). Pelo menos um. Cada um vira um container WEB. |
| `external_user_id` | string | não | Seu identificador para este serviço, como o ID do lojista no seu sistema. Volta nos avisos do webhook. Até 100 caracteres. |
| `webhook_url` | string | não | Endereço que recebe os avisos do serviço. Até 500 caracteres. |
| `webhook_config` | object | não | Configuração do webhook. |
| `webhook_config.headers` | object | não | Headers que a Wascer manda em cada aviso, como `{"Authorization": "Bearer ..."}`. |

**Resposta `202`**

| Campo | Tipo | Descrição |
|---|---|---|
| `serviceId` | string (uuid) | ID do serviço criado. |
| `externalUserId` | string | O `external_user_id` enviado, ou texto vazio. |
| `status` | string | Sempre `provisioning`. |
| `message` | string | Mensagem sobre o pedido. |
| `estimatedTime` | string | Tempo estimado, como `30-60 seconds`. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Faltou `integration_id` ou `template_web_ids`. |
| `400` |  | A conta não tem plano ativo, o plano está suspenso, ou o plano da conta exige contratar um plano novo para mais containers. |
| `400` |  | A integração não existe, está inativa ou a conta não a ativou. |
| `400` |  | A conta já chegou ao limite de serviços da integração. |
| `400` |  | Um dos `template_web_ids` não é template WEB desta integração. |

**Exemplo**

```bash
curl -s -X POST "https://waster.sourei.com.br/checkout-gtm/services" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{
    "integration_id": "'"$INTEGRATION_ID"'",
    "template_web_ids": ["'"$TEMPLATE_WEB_ID"'"],
    "external_user_id": "loja-123",
    "webhook_url": "https://sualoja.com.br/webhooks/wascer"
  }'
```

### Ver um serviço GTM

`GET /checkout-gtm/services/{id}` · Leitura (`read`) · chave de conta ou de agência

Traz o serviço com os containers, as variáveis de cada um e o webhook. Use para acompanhar o provisionamento.

- Os valores de `webhookConfig` vêm mascarados: só os 4 últimos caracteres aparecem.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string (uuid) | sim | ID do serviço (o `serviceId` da criação ou o `id` da listagem). |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (uuid) | ID do serviço. |
| `integrationId` | string (uuid) | ID da integração. |
| `externalUserId` | string | Seu identificador do serviço. Texto vazio quando não foi enviado. |
| `status` | string | `provisioning`, `active`, `error`, `suspended`, `deleting` ou `deleted`. |
| `containers` | object[] | Containers GTM do serviço. |
| `containers[].id` | string (uuid) | ID do registro do container na Wascer. |
| `containers[].containerType` | string | `WEB` ou `SERVER`. |
| `containers[].templateSlug` | string | Template aplicado. Pode vir `null`. |
| `containers[].containerId` | string | ID do container no GTM. É o `containerId` de [Editar variáveis de um container GTM](#editar-variaveis-de-um-container-gtm). `null` enquanto não foi criado. |
| `containers[].publicContainerId` | string | ID público do container no GTM, como `GTM-XXXXXXX`. Pode vir `null`. |
| `containers[].variableData` | object[] | Variáveis que você pode preencher. `null` enquanto o template não foi aplicado. |
| `containers[].variableData[].variableId` | string | ID da variável no GTM. |
| `containers[].variableData[].name` | string | Nome da variável no GTM. |
| `containers[].variableData[].displayName` | string | Nome para exibir. |
| `containers[].variableData[].description` | string | Descrição. Só vem quando existe. |
| `containers[].variableData[].value` | string | Valor atual. Texto vazio até ser preenchido. |
| `containers[].gtmServerUrl` | string | Endereço do servidor sGTM. Só no container `SERVER` de um serviço ativo; nos outros casos, `null`. |
| `webhookUrl` | string | Endereço do webhook. Pode vir `null`. |
| `webhookConfig` | object | Configuração do webhook, com os valores mascarados. Pode vir `null`. |
| `provisionedAt` | string (date-time) | Quando o serviço ficou pronto. `null` antes disso. |
| `createdAt` | string (date-time) | Quando foi criado. |
| `updatedAt` | string (date-time) | Última alteração. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | O serviço não existe ou é de outra conta. |

**Exemplo**

```bash
curl -s "https://waster.sourei.com.br/checkout-gtm/services/$SERVICE_ID" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Excluir serviço GTM

`DELETE /checkout-gtm/services/{id}` · Escrita (`write`) · chave de conta ou de agência

Exclui o serviço: o `status` vira `deleting` e os containers são removidos do GTM em segundo plano. Ao terminar, o `status` vira `deleted` e o webhook recebe `services.deleted`. Não tem volta.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string (uuid) | sim | ID do serviço. |

**Resposta `202`**

| Campo | Tipo | Descrição |
|---|---|---|
| `serviceId` | string (uuid) | ID do serviço. |
| `status` | string | Sempre `deleting`. |
| `message` | string | Mensagem sobre o pedido. |
| `estimatedTime` | string | Tempo estimado, como `30-60 seconds`. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | O serviço não existe ou é de outra conta. |

**Exemplo**

```bash
curl -s -X DELETE "https://waster.sourei.com.br/checkout-gtm/services/$SERVICE_ID" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)"
```

### Configurar o webhook do serviço

`PATCH /checkout-gtm/services/{id}/webhook` · Escrita (`write`) · chave de conta ou de agência

Troca o endereço do webhook e o `external_user_id` do serviço. A Wascer manda um `POST` com `{"event", "data"}` nos eventos `services.created`, `services.deleted` e `services.error`, com os headers de `webhook_config.headers`.

- Sem `webhook_config`, a configuração anterior continua.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | caminho | string (uuid) | sim | ID do serviço. |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `webhook_url` | string | sim | Endereço que recebe os avisos. Até 500 caracteres. |
| `external_user_id` | string | sim | Seu identificador para este serviço. Até 100 caracteres. |
| `webhook_config` | object | não | Configuração do webhook. |
| `webhook_config.headers` | object | não | Headers que a Wascer manda em cada aviso. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `serviceId` | string (uuid) | ID do serviço. |
| `webhookUrl` | string | Endereço gravado. |
| `externalUserId` | string | Identificador gravado. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | Faltou `webhook_url` ou `external_user_id`. |
| `400` |  | O serviço não existe ou é de outra conta. |

**Exemplo**

```bash
curl -s -X PATCH "https://waster.sourei.com.br/checkout-gtm/services/$SERVICE_ID/webhook" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{
    "webhook_url": "https://sualoja.com.br/webhooks/wascer",
    "external_user_id": "loja-123",
    "webhook_config": { "headers": { "Authorization": "Bearer seu-token" } }
  }'
```

### Editar variáveis de um container GTM

`PUT /checkout-gtm/services/containers/{containerId}/variables` · Escrita (`write`) · chave de conta ou de agência

Grava valores nas variáveis de um container do serviço. A Wascer atualiza as variáveis no GTM e publica uma versão nova em segundo plano; os valores aparecem em `variableData` de [Ver um serviço GTM](#ver-um-servico-gtm).

- O corpo é uma lista, não um objeto.
- Itens com `name` são gravados em todos os containers do serviço que têm uma variável com esse nome; o `variableId` do item não decide o destino. Nome que nenhum container tem é ignorado.
- Sem `name` e com `syncVariables` ligado na integração, o valor vai para a variável do `variableId` e para as variáveis de mesmo nome nos outros containers do serviço.
- Sem `name` e sem `syncVariables`, tudo vai para o container do caminho.

**Parâmetros**

| Nome | Onde | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `containerId` | caminho | string | sim | ID do container no GTM (o `containers[].containerId` de Ver um serviço GTM). |

**Corpo** (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `[]` | object[] | sim | As variáveis. Pelo menos uma. |
| `[].variableId` | string | sim | ID da variável no GTM (o `variableId` de `variableData`). |
| `[].value` | string | sim | Valor novo. |
| `[].name` | string | não | Nome da variável. Com ele, o destino é escolhido pelo nome. |

**Resposta `200`**

| Campo | Tipo | Descrição |
|---|---|---|
| `status` | string | Sempre `processing`: o pedido foi aceito e ainda está sendo aplicado. |
| `message` | string | Mensagem sobre o pedido. |

**Erros**

| Status | Código | Quando |
|---|---|---|
| `400` |  | O corpo não é uma lista, está vazio ou um item não tem `variableId` e `value`. |
| `400` |  | O container não existe ou é de outra conta. |

**Exemplo**

```bash
curl -s -X PUT "https://waster.sourei.com.br/checkout-gtm/services/containers/$GTM_CONTAINER_ID/variables" \
  -H "Authorization: Bearer $WASCER_API_KEY" \
  -H "x-request-id: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '[{"variableId":"12","value":"G-ABC123XYZ"}]'
```
