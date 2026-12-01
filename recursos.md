# Recursos da Wascer

Tudo o que a Wascer faz, área por área, e o que já dá para fazer pela API com uma chave só (`wc_us_` da conta ou `wc_ag_` da agência). A meta é que tudo o que você faz no painel também possa ser feito pela API, por um sistema seu ou por um agente de IA.

- **Disponível**: tem rota por chave. O link leva à rota na [Referência](https://wascer.com/docs/referencia).
- **Database API**: pela [Database API](https://wascer.com/docs/guia), com a chave `pk_` do container.
- **Em breve**: por enquanto, só pelo painel.

## Containers

O servidor do Google Tag Manager server-side (sGTM) que a Wascer hospeda para você.

| No painel | Pela API |
|---|---|
| Listar, buscar e filtrar containers | [Disponível](https://wascer.com/docs/referencia#listar-containers) |
| Criar container | [Disponível](https://wascer.com/docs/referencia#criar-container) |
| Ver os dados e o status do container | [Disponível](https://wascer.com/docs/referencia#ver-um-container) |
| Trocar a configuração do GTM (Container Config) | [Disponível](https://wascer.com/docs/referencia#trocar-a-configuracao-do-container) |
| Atualizar a versão do GTM | [Disponível](https://wascer.com/docs/referencia#atualizar-a-versao-do-gtm) |
| Excluir container | [Disponível](https://wascer.com/docs/referencia#excluir-container) |
| Acompanhar a publicação do container ao vivo | Em breve |
| Ver a versão mais recente do GTM | Em breve |

## Métricas de requisições

| No painel | Pela API |
|---|---|
| Requisições do mês de cada container | [Disponível](https://wascer.com/docs/referencia#listar-containers) |
| Gráfico e totais de requisições por período | Em breve |
| Requisições por país, site de origem, aparelho e caminho | Em breve |

## Domínios próprios

Vários domínios por container (Multi-Domain), cada um com SSL automático.

| No painel | Pela API |
|---|---|
| Adicionar domínio | [Disponível](https://wascer.com/docs/referencia#adicionar-dominio) |
| Listar domínios | [Disponível](https://wascer.com/docs/referencia#listar-dominios) |
| Acompanhar o SSL e a verificação do DNS | [Disponível](https://wascer.com/docs/referencia#ver-status-do-dominio) |
| Remover domínio | [Disponível](https://wascer.com/docs/referencia#remover-dominio) |

## WasLoader e Cookie Shield

| No painel | Pela API |
|---|---|
| Ver a configuração do WasLoader | [Disponível](https://wascer.com/docs/referencia#ver-o-wasloader) |
| Criar o WasLoader | [Disponível](https://wascer.com/docs/referencia#criar-o-wasloader) |
| Editar o WasLoader | [Disponível](https://wascer.com/docs/referencia#editar-o-wasloader) |
| Cookie Shield: escolher os cookies guardados no servidor | [Disponível](https://wascer.com/docs/referencia#criar-o-wasloader) |

## Boosters

| No painel | Pela API |
|---|---|
| Event Delay | [Disponível](https://wascer.com/docs/referencia#event-delay) |
| User ID | [Disponível](https://wascer.com/docs/referencia#user-id) |
| Geo Location | [Disponível](https://wascer.com/docs/referencia#geo-location) |
| Device headers | [Disponível](https://wascer.com/docs/referencia#device-headers) |
| Click ID Restorer | [Disponível](https://wascer.com/docs/referencia#click-id-restorer) |

## sGTM Preview Config

| No painel | Pela API |
|---|---|
| Ligar o preview com o token do GTM | [Disponível](https://wascer.com/docs/referencia#ligar-o-preview) |
| Desligar o preview | [Disponível](https://wascer.com/docs/referencia#desligar-o-preview) |
| Ver se o preview está ligado | [Disponível](https://wascer.com/docs/referencia#ver-o-status-do-preview) |

## Cache do GTM

| No painel | Pela API |
|---|---|
| Ligar o cache | [Disponível](https://wascer.com/docs/referencia#ligar-o-cache-do-gtm) |
| Desligar o cache | [Disponível](https://wascer.com/docs/referencia#desligar-o-cache-do-gtm) |
| Limpar o cache | [Disponível](https://wascer.com/docs/referencia#limpar-o-cache-do-gtm) |

## Conexão com o Google

| No painel | Pela API |
|---|---|
| Conectar e desconectar a conta Google | Em breve |
| Enviar, ver e remover a service account do Google | Em breve |
| Listar planilhas do Google Sheets | Em breve |

## Logs do sistema

| No painel | Pela API |
|---|---|
| Ligar e desligar a coleta | [Disponível](https://wascer.com/docs/referencia#ligar-ou-desligar-a-coleta-de-logs) |
| Listar e filtrar logs por período | [Disponível](https://wascer.com/docs/referencia#listar-logs) |
| Ver um log inteiro | [Disponível](https://wascer.com/docs/referencia#ver-um-log) |
| Ver os logs da mesma requisição | [Disponível](https://wascer.com/docs/referencia#ver-logs-relacionados) |
| Tipos de evento do período | [Disponível](https://wascer.com/docs/referencia#listar-tipos-de-evento) |

## Wascer DB

| No painel | Pela API |
|---|---|
| Ligar e desligar o banco | [Disponível](https://wascer.com/docs/referencia#ligar-o-wascer-db) |
| Preview do banco no GTM | [Disponível](https://wascer.com/docs/referencia#ligar-o-preview-do-banco) |
| Listar e buscar documentos | [Disponível](https://wascer.com/docs/referencia#listar-documentos) |
| Editar um documento | [Disponível](https://wascer.com/docs/referencia#editar-um-documento) |
| Apagar um campo do documento | [Disponível](https://wascer.com/docs/referencia#apagar-um-campo-do-documento) |
| Criar e listar coleções | [Database API](https://wascer.com/docs/guia) |
| Criar, buscar, substituir e apagar documentos | [Database API](https://wascer.com/docs/guia) |
| Apagar um documento com a chave da conta | Em breve |
| Mover um documento de coleção | Em breve |

## Agência

| No painel | Pela API |
|---|---|
| Ver e editar os dados da agência | [Disponível](https://wascer.com/docs/referencia#editar-os-dados-da-agencia) |
| Onboarding da agência | [Disponível](https://wascer.com/docs/referencia#ver-o-onboarding-da-agencia) |
| Equipe: listar, trocar o papel e remover | [Disponível](https://wascer.com/docs/referencia#listar-a-equipe) |
| Convites da equipe | [Disponível](https://wascer.com/docs/referencia#convidar-para-a-equipe) |
| Carteira de clientes | [Disponível](https://wascer.com/docs/referencia#listar-a-carteira-de-clientes) |
| Criar conta de cliente | [Disponível](https://wascer.com/docs/referencia#criar-conta-de-cliente) |
| Vincular uma conta existente | [Disponível](https://wascer.com/docs/referencia#vincular-conta-existente) |
| Operar a conta de um cliente: containers, domínios, WasLoader, boosters, logs e banco | [Disponível](https://wascer.com/docs/referencia#como-chamar), com o header `x-workspace` |
| Link de cadastro de cobrança do cliente | Em breve |
| Contratar, trocar e cancelar o plano do cliente | Em breve |
| Cartões e faturas da agência | Em breve |
| Notas fiscais da agência | Em breve |
| Loja de tags: conectar o GitHub, publicar, editar e excluir tags | Em breve |
| Comissões, indicações e saques | Em breve |

## Plano e cobrança

| No painel | Pela API |
|---|---|
| Catálogo de planos | Em breve |
| Ver, assinar, trocar e cancelar o plano | Em breve |
| Upgrade automático e cupom | Em breve |
| Consumo do mês e histórico | Em breve |
| Dados de cobrança, moeda e cartões | Em breve |
| Faturas e notas fiscais | Em breve |

## Chaves de API

| No painel | Pela API |
|---|---|
| Criar, listar e revogar chaves da conta e da agência | Em breve |
| Chaves da Database API (`pk_`) | Em breve |

## Conta e pessoas

| No painel | Pela API |
|---|---|
| Configurações da conta | Em breve |
| Alertas de uso e e-mails de aviso | Em breve |
| Pessoas com acesso à conta: convidar, trocar o papel e remover | Em breve |

## Notificações

| No painel | Pela API |
|---|---|
| Listar, marcar como lidas e dispensar | Em breve |
| Receber em tempo real | Em breve |

## Suporte

| No painel | Pela API |
|---|---|
| Abrir, ver e responder tickets, com anexos | Em breve |
| Registro de atividade da conta | Em breve |

## Templates e integrações

| No painel | Pela API |
|---|---|
| Catálogo de tags | Em breve |
| Integrações e serviços GTM | Em breve |

## Analytics

| No painel | Pela API |
|---|---|
| Conectar o Meta Ads e o Google Analytics | Em breve |
| Contas de anúncios e campanhas por período | Em breve |

## Próximos passos

- Para começar: [Chaves de API](https://wascer.com/docs/api-keys).
- Todas as rotas disponíveis: [Referência](https://wascer.com/docs/referencia).
- Para um agente de IA operar a sua conta: [Usar com IA](https://wascer.com/docs/ia).
