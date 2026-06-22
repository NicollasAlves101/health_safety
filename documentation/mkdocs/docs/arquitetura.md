# Arquitetura do Sistema

O sistema **Health & Safety** é construído em uma arquitetura de duas camadas simples, com um Frontend estático se comunicando com um Backend servido através do Node.js.

## Componentes

### 1. Frontend
- **Tecnologias**: HTML, CSS, JavaScript (Vanilla).
- **Estrutura**: Composto por arquivos em `frontend/`, onde `index.html` atua como o ponto de entrada principal e arquivos auxiliares em `views/` podem modularizar a aplicação.
- **Funcionamento**: A interface faz requisições HTTP RESTful para a API do Backend a fim de buscar, criar, atualizar ou deletar dados de colaboradores, inspeções, acidentes, etc. As exibições são atualizadas dinamicamente através do DOM Manipulation.

### 2. Backend
- **Tecnologias**: Node.js com o módulo nativo `http`. Não utiliza frameworks como Express, lidando diretamente com o roteamento através de um `ApiController.js`.
- **Arquitetura de Software**:
    - `server.js`: Ponto de entrada, levanta o servidor na porta correspondente e encaminha todas as requisições para os "Controllers".
    - `controllers/ApiController.js`: Responsável por interpretar as rotas (`/api/colaboradores`, `/api/setores`, etc.), extrair dados via JSON e chamar os métodos corretos do banco de dados.
    - `models/`: Contém as classes das entidades (ex: `Colaborador.js`, `Epi.js`). O arquivo central é o `Database.js`.

### 3. Banco de Dados
- O sistema opera com um banco de dados em memória, definido pela classe genérica em `models/Database.js`. 
- Ao iniciar o servidor, ele pré-carrega uma série de dados realistas. 
- As operações são baseadas em coleções (Arrays) para cada entidade, permitindo uma simulação eficaz de um SGBD sem a necessidade de infraestrutura externa para fins de homologação e prova de conceito (PoC).
