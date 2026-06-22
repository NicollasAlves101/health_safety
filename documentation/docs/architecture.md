# Arquitetura do Sistema

## Visão Geral das Camadas

O SafeWork segue uma arquitetura **MVC simplificada** com separação estrita entre frontend e backend:

```
┌──────────────────────────────────────────┐
│           CAMADA DE APRESENTAÇÃO          │
│  frontend/index.html                     │
│  frontend/css/style.css                  │
│  frontend/views/js/script.js             │
└──────────────────────────────────────────┘
                    ↕ HTTP/REST fetch()
┌──────────────────────────────────────────┐
│            CAMADA DE CONTROLE            │
│  backend/server.js (http nativo)         │
│  backend/controllers/ApiController.js   │
└──────────────────────────────────────────┘
                    ↕ Chamadas de método
┌──────────────────────────────────────────┐
│             CAMADA DE DADOS              │
│  backend/models/Database.js             │
│  backend/models/*.js (10 classes POO)   │
└──────────────────────────────────────────┘
```

## Estrutura de Arquivos Completa

```
healt_safety/
├── backend/
│   ├── server.js               # Servidor HTTP (porta 3000) + roteamento estático/API
│   ├── test.js                 # Testes unitários manuais de todos os models
│   ├── controllers/
│   │   └── ApiController.js   # CRUD genérico + regras de negócio de EPI
│   └── models/
│       ├── Database.js         # In-memory store — tabelas + CRUD + relatórios
│       ├── Colaborador.js      # Classe: id, nome, cpf, cargoId, setorId, status
│       ├── Setor.js            # Classe: id, nome, responsavel, localizacao
│       ├── Cargo.js            # Classe: id, nome, descricao, nivelRisco
│       ├── Epi.js              # Classe: id, nome, CA, validadeCA, estoque
│       ├── EntregaEpi.js       # Classe: id, colaboradorId, epiId, validade, status
│       ├── Acidente.js         # Classe: id, colaboradorId, setorId, gravidade
│       ├── ExameMedico.js      # Classe: id, colaboradorId, tipoExame, resultado
│       ├── Treinamento.js      # Classe: id, nome, cargaHoraria, validadeMeses
│       ├── ParticipacaoTreinamento.js  # Classe: id, colaboradorId, treinamentoId, status
│       └── Inspecao.js         # Classe: id, setorId, itensAvaliados[], status
│
├── frontend/
│   ├── index.html              # Ponto de entrada SPA — HTML5 semântico
│   ├── css/
│   │   └── style.css          # Design system (variáveis CSS, temas, WCAG)
│   └── views/js/
│       └── script.js          # Toda lógica SPA (~3000 linhas)
│
└── documentation/
    ├── README.md               # Documentação principal
    ├── safework_diagrams.drawio  # 5 diagramas (Arquitetura, Classes, ER, API, Fluxo)
    ├── dicionario_de_dados.csv   # Dicionário de dados (Excel/Google Sheets)
    ├── mkdocs.yml              # Configuração MkDocs
    └── docs/                  # Fonte desta documentação MkDocs
```

## Frontend (SPA)

O frontend é uma **Single Page Application** pura. Toda a navegação ocorre sem recarregar a página.

### Módulos Internos do `script.js`

| Módulo | Responsabilidade |
|--------|-----------------|
| `UIController` | Gerencia tema (claro/escuro/alto contraste), fonte, sidebar toggle |
| `DashboardModule` | Busca estatísticas via `/api/relatorios/*` e renderiza KPIs |
| `ColaboradoresModule` | CRUD de colaboradores com formulário modal |
| `SetoresCargosModule` | CRUD de setores e cargos em abas |
| `EpisModule` | CRUD de EPIs + registro de entregas e devoluções |
| `AcidentesModule` | Registro e listagem de acidentes |
| `ExamesModule` | CRUD de exames médicos |
| `TreinamentosModule` | CRUD de treinamentos + participações |
| `InspecoesModule` | Inspeções com checklist de itens |

### Fluxo de Inicialização

```mermaid
sequenceDiagram
    Browser->>server.js: GET /
    server.js->>Browser: index.html
    Browser->>server.js: GET /css/style.css
    Browser->>server.js: GET /views/js/script.js
    Browser->>Browser: script.js: init()
    Browser->>server.js: GET /api/relatorios/estatisticas
    Browser->>server.js: GET /api/relatorios/acidentes
    Browser->>server.js: GET /api/relatorios/treinamentos
    server.js->>Browser: JSON responses
    Browser->>Browser: Renderiza Dashboard
```

## Backend (Node.js Nativo)

O servidor usa **apenas módulos nativos do Node.js**: `http`, `fs`, `path`. Sem Express, sem Koa, sem nenhum framework.

### `server.js` — Responsabilidades

1. Configura cabeçalhos CORS
2. Trata requisições `OPTIONS` (preflight)
3. Roteia `/api/*` → `ApiController.handle()`
4. Serve arquivos estáticos de `/frontend/` para qualquer outra rota

### `ApiController.js` — Responsabilidades

1. Identifica o recurso pela URL (via `_mapResource()`)
2. Despacha para o método CRUD correto na `Database`
3. Aplica **regras de negócio de EPI** (validação de estoque)
4. Trata rotas especiais de relatório (`/api/relatorios/*`)
5. Serializa respostas JSON

### `Database.js` — Responsabilidades

1. Mantém 10 arrays (tabelas) em memória
2. Implementa CRUD genérico para todas as entidades
3. Instancia objetos das classes corretas usando `_obterClasse()`
4. Gera 3 relatórios consolidados
5. Inicializa com dados de exemplo realistas via `_inicializarDados()`

## Design System (CSS)

O `style.css` usa **variáveis CSS custom properties** como tokens de design:

```css
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f1f5f9;
  --text-primary: #1e293b;
  --accent-color: #3b82f6;
  --transition-speed: 0.25s;
  --base-font-size: 16px;
  /* ... */
}

[data-theme="dark"] { /* sobreposição de variáveis */ }
[data-theme="high-contrast"] { /* sobreposição de variáveis */ }
```

Isso permite trocar de tema com uma única mudança no atributo `data-theme` do `<html>`.
