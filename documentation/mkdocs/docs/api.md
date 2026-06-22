# Endpoints da API

O arquivo `ApiController.js` processa as rotas na convenção REST, padronizando os verbos HTTP para operações CRUD no banco de dados.

## Padrão de URL

A URL base para os endpoints da API é `/api/<tabela>`. 

As `<tabela>` válidas correspondem aos nomes no banco de dados:
- `colaboradores`
- `setores`
- `cargos`
- `epis`
- `entregasEpi`
- `acidentes`
- `examesMedicos`
- `treinamentos`
- `participacoesTreinamentos`
- `inspecoes`

## Verbos HTTP Suportados

### `GET /api/<tabela>`
Retorna todos os registros daquela tabela. Pode ser estendido futuramente para suportar paginação e filtros via query strings.

### `GET /api/<tabela>/<id>`
Retorna um registro específico baseado no `id` fornecido na URL.

### `POST /api/<tabela>`
Cria um novo registro. O corpo da requisição (Payload) deve ser um JSON válido contendo os atributos esperados pela classe de modelo correspondente. Retorna o objeto criado e código `201 Created`.

### `PUT /api/<tabela>/<id>`
Atualiza os dados de um registro existente. Apenas os campos enviados no JSON serão alterados (comportamento similar a um `PATCH` parcial).

### `DELETE /api/<tabela>/<id>`
Remove fisicamente o registro do banco de dados (ou altera seu status para Inativo, dependendo da regra de negócio de cada tabela tratada no Model). Retorna sucesso com código `200` ou erro se o ID não existir.

## Endpoints de Relatórios e Dashboard

O controlador de rotas também mapeia rotas específicas em `/api/dashboard/` para alimentar os relatórios do sistema com estatísticas agregadas:

- **`GET /api/dashboard/estatisticas`**
  - Retorna a contagem total de funcionários ativos/inativos, acidentes do período, itens de EPI vencidos, pendências em inspeções e exames. Utilizado nos cards da página inicial.
  
- **`GET /api/dashboard/acidentes-por-setor`**
  - Gera um agrupamento e listagem cruzada para gráficos, retornando o volume e histórico de acidentes classificados pelos respectivos setores.

- **`GET /api/dashboard/treinamentos-pendentes`**
  - Checa as participações em treinamentos e cruza com os prazos de validade das NRs para retornar um array de quais colaboradores precisam realizar cursos de reciclagem, com o status de "Reprovado", "Agendado/Pendente" ou "Expirado".
