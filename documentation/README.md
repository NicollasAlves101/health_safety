# 🛡️ SafeWork — Sistema de Saúde e Segurança do Trabalho

> Dashboard administrativo web para controle digital de colaboradores, EPIs, exames médicos, acidentes, treinamentos e inspeções de segurança. Construído com JavaScript puro (sem frameworks), Node.js nativo e acessibilidade WCAG 2.1 AA.

---

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Funcionalidades](#funcionalidades)
- [Arquitetura do Sistema](#arquitetura-do-sistema)
- [Estrutura de Arquivos](#estrutura-de-arquivos)
- [Modelos de Dados (Entidades)](#modelos-de-dados-entidades)
- [API REST — Endpoints](#api-rest--endpoints)
- [Regras de Negócio](#regras-de-negócio)
- [Acessibilidade (WCAG 2.1 AA)](#acessibilidade-wcag-21-aa)
- [Como Executar](#como-executar)
- [Documentação Adicional](#documentação-adicional)
- [Stack Técnica](#stack-técnica)

---

## Visão Geral

O **SafeWork** é uma aplicação web SPA (Single Page Application) que digitaliza o controle de Saúde e Segurança do Trabalho (SST) de uma empresa, substituindo planilhas por um dashboard interativo e centralizado.

### Problema Resolvido

| Antes (Planilhas) | Depois (SafeWork) |
|---|---|
| Registros dispersos em Excel | Dashboard centralizado |
| Sem alertas de vencimento | Alertas automáticos de CA e validade de EPI |
| Relatórios manuais demorados | Relatórios gerados em tempo real |
| Sem controle de estoque de EPI | Estoque atualizado automaticamente |
| Sem histórico de treinamentos | Controle de reciclagem por NR |

---

## Funcionalidades

### 📊 Dashboard Principal
- KPIs consolidados (colaboradores, acidentes, EPIs, exames, treinamentos, inspeções)
- Alertas automáticos de itens críticos
- Cards de resumo com totais e indicadores de alerta

### 👥 Colaboradores
- CRUD completo (Cadastrar, Visualizar, Editar, Inativar)
- Vinculação a cargo e setor
- Controle de status (Ativo/Inativo)

### 🏢 Setores & Cargos
- Gestão de setores com responsável e localização
- Gestão de cargos com nível de risco ocupacional (Baixo/Médio/Alto)

### 🦺 Controle de EPIs
- Cadastro de EPIs com Certificado de Aprovação (CA) e validade
- **Controle de estoque automatizado** (decremento na entrega, reposição na devolução)
- Alertas de CA vencido e entregas expiradas
- Registro de devoluções

### 🚨 Registro de Acidentes
- Registro com colaborador, setor, data, descrição e gravidade (Leve/Moderada/Grave)
- Campo de providências tomadas
- Relatório de acidentes por setor

### 🩺 Exames Médicos
- Controle de exames Admissional, Periódico, Demissional e Retorno ao Trabalho
- Resultado (Apto/Inapto) com observações clínicas

### 📚 Treinamentos & Participações
- Cadastro de treinamentos com carga horária e validade em meses
- Controle de participações por colaborador
- **Relatório automático de treinamentos pendentes/expirados** com cálculo de reciclagem

### 🔍 Inspeções de Segurança
- Checklist de itens avaliados (aprovado/reprovado)
- **Status calculado automaticamente**: Aprovado | Reprovado com Pendências
- Campo de observações e não conformidades

### ♿ Acessibilidade
- Temas Claro, Escuro e Alto Contraste
- Ajuste de tamanho de fonte (A- / A+)
- Menu lateral retrátil (botão toggle hambúrguer)
- Design responsivo (mobile-first)

---

## Arquitetura do Sistema

```
┌─────────────────────────────────────────┐      HTTP/REST (fetch)
│             CLIENTE (Browser)           │◄──────────────────────►
│  index.html + css/style.css             │
│  views/js/script.js (SPA)               │
│  ├── DashboardModule                    │
│  ├── ColaboradoresModule                │
│  ├── SetoresCargosModule                │
│  ├── EpisModule                         │
│  ├── AcidentesModule                    │
│  ├── ExamesModule                       │
│  ├── TreinamentosModule                 │
│  ├── InspecoesModule                    │
│  └── UIController                       │
└─────────────────────────────────────────┘
              ↕ HTTP :3000
┌─────────────────────────────────────────┐
│          SERVIDOR (Node.js)             │
│  server.js (http nativo)                │
│  ├── Roteamento de arquivos estáticos   │
│  └── Roteamento de API (/api/...)       │
│       └── ApiController.js             │
│            └── Database.js (in-memory) │
│                 ├── Colaborador.js      │
│                 ├── Setor.js            │
│                 ├── Cargo.js            │
│                 ├── Epi.js              │
│                 ├── EntregaEpi.js       │
│                 ├── Acidente.js         │
│                 ├── ExameMedico.js      │
│                 ├── Treinamento.js      │
│                 ├── ParticipacaoTreinamento.js
│                 └── Inspecao.js         │
└─────────────────────────────────────────┘
```

> **⚠️ Armazenamento**: Os dados são mantidos em memória RAM (arrays JavaScript). Todos os registros são reinicializados com dados de exemplo ao reiniciar o servidor. Não há banco de dados persistente.

---

## Estrutura de Arquivos

```
healt_safety/
├── backend/
│   ├── server.js                        # Servidor HTTP nativo Node.js (porta 3000)
│   ├── test.js                          # Testes unitários manuais
│   ├── controllers/
│   │   └── ApiController.js             # Controller RESTful genérico (CRUD + negócio)
│   └── models/
│       ├── Database.js                  # In-memory store + relatórios
│       ├── Colaborador.js               # Classe Colaborador (POO)
│       ├── Setor.js                     # Classe Setor (POO)
│       ├── Cargo.js                     # Classe Cargo (POO)
│       ├── Epi.js                       # Classe Epi (POO)
│       ├── EntregaEpi.js                # Classe EntregaEpi (POO)
│       ├── Acidente.js                  # Classe Acidente (POO)
│       ├── ExameMedico.js               # Classe ExameMedico (POO)
│       ├── Treinamento.js               # Classe Treinamento (POO)
│       ├── ParticipacaoTreinamento.js   # Classe ParticipacaoTreinamento (POO)
│       └── Inspecao.js                  # Classe Inspecao (POO)
│
├── frontend/
│   ├── index.html                       # Ponto de entrada SPA — estrutura semântica HTML5
│   ├── css/
│   │   └── style.css                    # Design system completo (variáveis CSS, temas, WCAG)
│   └── views/
│       └── js/
│           └── script.js                # Toda lógica SPA do frontend (~3000 linhas)
│
└── documentation/
    ├── README.md                        # Esta documentação
    ├── safework_diagrams.drawio         # Diagramas Draw.io (Arquitetura, Classes, ER, API, Fluxo)
    ├── dicionario_de_dados.csv          # Dicionário de dados (compatível Excel/Google Sheets)
    ├── mkdocs.yml                       # Configuração MkDocs
    └── docs/                            # Fonte MkDocs
        ├── index.md
        ├── architecture.md
        ├── api.md
        ├── data_dictionary.md
        ├── business_rules.md
        └── accessibility.md
```

---

## Modelos de Dados (Entidades)

### `Colaborador`

| Campo | Tipo | Obrigatório | Domínio |
|-------|------|-------------|---------|
| `id` | number | ✅ Auto | Inteiro auto-incremento |
| `nome` | string | ✅ | Texto livre (max 150 chars) |
| `cpf` | string | ✅ | 11 dígitos, único no sistema |
| `cargoId` | number (FK) | ✅ | Referência a `Cargo.id` |
| `setorId` | number (FK) | ✅ | Referência a `Setor.id` |
| `dataAdmissao` | string | ✅ | Formato `YYYY-MM-DD` |
| `status` | enum | ❌ | `'Ativo'` \| `'Inativo'` |

### `Setor`

| Campo | Tipo | Obrigatório | Domínio |
|-------|------|-------------|---------|
| `id` | number | ✅ Auto | Inteiro auto-incremento |
| `nome` | string | ✅ | Texto livre |
| `responsavel` | string | ✅ | Nome do responsável |
| `localizacao` | string | ✅ | Localização física |

### `Cargo`

| Campo | Tipo | Obrigatório | Domínio |
|-------|------|-------------|---------|
| `id` | number | ✅ Auto | Inteiro auto-incremento |
| `nome` | string | ✅ | Nome do cargo |
| `descricao` | string | ✅ | Atividades e responsabilidades |
| `nivelRisco` | enum | ❌ | `'Baixo'` \| `'Médio'` \| `'Alto'` |

### `Epi`

| Campo | Tipo | Obrigatório | Domínio |
|-------|------|-------------|---------|
| `id` | number | ✅ Auto | Inteiro auto-incremento |
| `nome` | string | ✅ | Nome do equipamento |
| `descricao` | string | ✅ | Especificação técnica |
| `certificadoAprovacao` | string | ✅ | Número CA (MTE) |
| `validadeCA` | string | ✅ | `YYYY-MM-DD` |
| `quantidadeEstoque` | number | ❌ | Inteiro `>= 0` (gerenciado automaticamente) |

### `EntregaEpi`

| Campo | Tipo | Obrigatório | Domínio |
|-------|------|-------------|---------|
| `id` | number | ✅ Auto | Inteiro auto-incremento |
| `colaboradorId` | number (FK) | ✅ | Referência a `Colaborador.id` |
| `epiId` | number (FK) | ✅ | Referência a `Epi.id` |
| `dataEntrega` | string | ✅ | `YYYY-MM-DD` |
| `quantidade` | number | ❌ | Inteiro `>= 1` |
| `validadeUsoDias` | number | ❌ | Dias de vida útil (padrão: 180) |
| `dataDevolucao` | string\|null | ❌ | `YYYY-MM-DD` ou `null` |
| `status` | enum | ❌ | `'Entregue'` \| `'Devolvido'` \| `'Expirado'` |

### `Acidente`

| Campo | Tipo | Obrigatório | Domínio |
|-------|------|-------------|---------|
| `id` | number | ✅ Auto | Inteiro auto-incremento |
| `colaboradorId` | number (FK) | ✅ | Referência a `Colaborador.id` |
| `setorId` | number (FK) | ✅ | Referência a `Setor.id` |
| `dataOcorrencia` | string | ✅ | `YYYY-MM-DD` |
| `descricao` | string | ✅ | Descrição do acidente |
| `gravidade` | enum | ❌ | `'Leve'` \| `'Moderada'` \| `'Grave'` |
| `providenciasTomadas` | string | ❌ | Ações corretivas |

### `ExameMedico`

| Campo | Tipo | Obrigatório | Domínio |
|-------|------|-------------|---------|
| `id` | number | ✅ Auto | Inteiro auto-incremento |
| `colaboradorId` | number (FK) | ✅ | Referência a `Colaborador.id` |
| `tipoExame` | enum | ✅ | `'Admissional'` \| `'Periódico'` \| `'Demissional'` \| `'Retorno ao Trabalho'` |
| `dataRealizacao` | string | ✅ | `YYYY-MM-DD` |
| `resultado` | enum | ❌ | `'Apto'` \| `'Inapto'` |
| `observacoes` | string | ❌ | Observações clínicas |

### `Treinamento`

| Campo | Tipo | Obrigatório | Domínio |
|-------|------|-------------|---------|
| `id` | number | ✅ Auto | Inteiro auto-incremento |
| `nome` | string | ✅ | Nome do treinamento (ex: NR 12) |
| `descricao` | string | ✅ | Ementa / conteúdo programático |
| `cargaHoraria` | number | ❌ | Horas `>= 1` (padrão: 8) |
| `validadeMeses` | number | ❌ | Meses até reciclagem (padrão: 12) |

### `ParticipacaoTreinamento`

| Campo | Tipo | Obrigatório | Domínio |
|-------|------|-------------|---------|
| `id` | number | ✅ Auto | Inteiro auto-incremento |
| `colaboradorId` | number (FK) | ✅ | Referência a `Colaborador.id` |
| `treinamentoId` | number (FK) | ✅ | Referência a `Treinamento.id` |
| `dataRealizacao` | string | ✅ | `YYYY-MM-DD` |
| `status` | enum | ❌ | `'Aprovado'` \| `'Reprovado'` \| `'Pendente'` |

### `Inspecao`

| Campo | Tipo | Obrigatório | Domínio |
|-------|------|-------------|---------|
| `id` | number | ✅ Auto | Inteiro auto-incremento |
| `setorId` | number (FK) | ✅ | Referência a `Setor.id` |
| `dataInspecao` | string | ✅ | `YYYY-MM-DD` |
| `itensAvaliados` | Array | ❌ | `[{ nome: string, aprovado: boolean }]` |
| `status` | enum | ❌ | `'Aprovado'` \| `'Reprovado com Pendências'` (auto-calculado) |
| `observacoes` | string | ❌ | Não conformidades identificadas |

---

## API REST — Endpoints

Base URL: `http://localhost:3000`

### Recursos CRUD

| Método | Rota | Descrição | Status |
|--------|------|-----------|--------|
| `GET` | `/api/colaboradores` | Lista todos os colaboradores | 200 |
| `GET` | `/api/colaboradores/:id` | Retorna colaborador por ID | 200, 404 |
| `POST` | `/api/colaboradores` | Cria novo colaborador | 201, 400 |
| `PUT` | `/api/colaboradores/:id` | Atualiza colaborador | 200, 404 |
| `DELETE` | `/api/colaboradores/:id` | Remove colaborador | 200, 404 |
| `GET` | `/api/setores` | Lista todos os setores | 200 |
| `POST` | `/api/setores` | Cria novo setor | 201 |
| `PUT` | `/api/setores/:id` | Atualiza setor | 200, 404 |
| `DELETE` | `/api/setores/:id` | Remove setor | 200, 404 |
| `GET` | `/api/cargos` | Lista todos os cargos | 200 |
| `POST` | `/api/cargos` | Cria novo cargo | 201 |
| `PUT` | `/api/cargos/:id` | Atualiza cargo | 200, 404 |
| `DELETE` | `/api/cargos/:id` | Remove cargo | 200, 404 |
| `GET` | `/api/epis` | Lista todos os EPIs | 200 |
| `POST` | `/api/epis` | Cadastra novo EPI | 201 |
| `PUT` | `/api/epis/:id` | Atualiza EPI | 200, 404 |
| `DELETE` | `/api/epis/:id` | Remove EPI | 200, 404 |
| `GET` | `/api/entregas-epi` | Lista todas as entregas | 200 |
| `POST` | `/api/entregas-epi` | Registra entrega de EPI (valida estoque) | 201, 400 |
| `PUT` | `/api/entregas-epi/:id` | Atualiza entrega / devolução | 200, 404 |
| `DELETE` | `/api/entregas-epi/:id` | Remove entrega (devolve estoque se Entregue) | 200, 404 |
| `GET` | `/api/acidentes` | Lista todos os acidentes | 200 |
| `POST` | `/api/acidentes` | Registra novo acidente | 201 |
| `PUT` | `/api/acidentes/:id` | Atualiza acidente | 200, 404 |
| `DELETE` | `/api/acidentes/:id` | Remove acidente | 200, 404 |
| `GET` | `/api/exames` | Lista todos os exames médicos | 200 |
| `POST` | `/api/exames` | Registra novo exame | 201 |
| `PUT` | `/api/exames/:id` | Atualiza exame | 200, 404 |
| `DELETE` | `/api/exames/:id` | Remove exame | 200, 404 |
| `GET` | `/api/treinamentos` | Lista todos os treinamentos | 200 |
| `POST` | `/api/treinamentos` | Cadastra novo treinamento | 201 |
| `PUT` | `/api/treinamentos/:id` | Atualiza treinamento | 200, 404 |
| `DELETE` | `/api/treinamentos/:id` | Remove treinamento | 200, 404 |
| `GET` | `/api/participacoes` | Lista todas as participações | 200 |
| `POST` | `/api/participacoes` | Registra participação | 201 |
| `PUT` | `/api/participacoes/:id` | Atualiza participação | 200, 404 |
| `DELETE` | `/api/participacoes/:id` | Remove participação | 200, 404 |
| `GET` | `/api/inspecoes` | Lista todas as inspeções | 200 |
| `POST` | `/api/inspecoes` | Registra nova inspeção | 201 |
| `PUT` | `/api/inspecoes/:id` | Atualiza inspeção | 200, 404 |
| `DELETE` | `/api/inspecoes/:id` | Remove inspeção | 200, 404 |

### Relatórios Especiais

| Método | Rota | Descrição | Status |
|--------|------|-----------|--------|
| `GET` | `/api/relatorios/estatisticas` | KPIs consolidados para o dashboard | 200 |
| `GET` | `/api/relatorios/acidentes` | Acidentes agrupados por setor | 200 |
| `GET` | `/api/relatorios/treinamentos` | Treinamentos pendentes e expirados | 200 |

### Formato de Erro

```json
{
  "erro": "Mensagem descritiva do erro"
}
```

---

## Regras de Negócio

| # | Entidade | Descrição |
|---|----------|-----------|
| RN-01 | EPI / EntregaEpi | Ao criar uma EntregaEpi, o sistema valida se o EPI existe e se há estoque suficiente. Retorna HTTP 400 se insuficiente. |
| RN-02 | EPI / EntregaEpi | O estoque do EPI é **decrementado automaticamente** ao confirmar uma entrega. |
| RN-03 | EPI / EntregaEpi | Ao registrar devolução (status → `Devolvido`), o estoque é **reposto automaticamente**. |
| RN-04 | EPI / EntregaEpi | Ao **deletar** uma EntregaEpi com status `'Entregue'`, o estoque é reposto. |
| RN-05 | EntregaEpi | O status `'Expirado'` é calculado automaticamente por `estaExpirada()` comparando `dataEntrega + validadeUsoDias` vs. data atual. |
| RN-06 | Epi | O método `estaVencido()` alerta sobre CAs com `validadeCA` anterior à data atual. |
| RN-07 | Colaborador | O `status` só aceita `'Ativo'` ou `'Inativo'`. Validado por `atualizarStatus()`. |
| RN-08 | Inspecao | O `status` é calculado por `definirStatusFinal()`: qualquer item com `aprovado=false` → `'Reprovado com Pendências'`. |
| RN-09 | ParticipacaoTreinamento | O relatório de pendências usa `calcularProximaReciclagem()` para checar validade do treinamento por colaborador. |
| RN-10 | Cargo | O `nivelRisco` orienta a obrigatoriedade de EPIs e periodicidade de exames (controle manual pelo gestor). |

---

## Acessibilidade (WCAG 2.1 AA)

O SafeWork foi desenvolvido seguindo as diretrizes **WCAG 2.1 nível AA** e padrões **W3C**:

### Critérios Implementados

| Critério | Implementação |
|----------|---------------|
| **1.1.1 Conteúdo Não Textual** | `aria-label` em todos os botões com ícone; `aria-hidden="true"` em emojis decorativos |
| **1.3.1 Informações e Relações** | HTML5 semântico: `<header>`, `<main>`, `<aside>`, `<nav>`, `<footer>`, `role=` em todos os elementos chave |
| **1.4.3 Contraste (Mínimo)** | Relação mínima 4.5:1 nos temas padrão; 7:1 no tema Alto Contraste |
| **1.4.4 Redimensionar Texto** | Botões A- / A+ ajustam `font-size` de 14px a 22px via variável CSS `--base-font-size` |
| **1.4.10 Reflow** | Layout responsivo (CSS Grid + Flexbox); menu lateral colapsa em mobile |
| **2.1.1 Teclado** | Toda navegação acessível via Tab/Enter/Espaço; `tabindex` gerenciado |
| **2.4.1 Ignorar Blocos** | Link "Pular para o conteúdo principal" visível ao receber foco |
| **2.4.6 Cabeçalhos e Rótulos** | Hierarquia correta H1→H2→H3; labels explícitos em todos os campos de formulário |
| **3.2.2 Na Entrada** | Formulários não submetem automaticamente; validação só ao submeter |
| **4.1.2 Nome, Função, Valor** | `aria-expanded`, `aria-current`, `aria-controls`, `aria-live` implementados |

### Funcionalidades de Acessibilidade

- 🌞 **Tema Claro** — Padrão, fundo branco/cinza, texto escuro
- 🌙 **Tema Escuro** — Fundo escuro `#0f172a`, texto claro, baixo cansaço visual
- 🌓 **Alto Contraste** — Fundo preto puro, texto amarelo/branco (7:1+)
- **A- / A+** — Fonte de 14px a 22px, em passos de 2px
- **Skip Link** — "Pular para conteúdo principal" no topo do DOM
- **`aria-live`** — Anúncios de mudança de página para leitores de tela
- **Menu retrátil** — Sidebar pode ser aberta/fechada com botão hambúrguer ou `×`

---

## Como Executar

### Pré-requisitos

- **Node.js** >= 14.x instalado
- Nenhuma dependência npm é necessária (JavaScript puro)

### Passos

```bash
# 1. Navegue até a pasta do projeto
cd healt_safety

# 2. Inicie o servidor
node backend/server.js

# 3. Acesse no navegador
# http://localhost:3000
```

### Executar Testes

```bash
node backend/test.js
```

Os testes validam as classes de modelo (Colaborador, Epi, EntregaEpi, etc.) com casos de uso reais.

---

## Documentação Adicional

| Arquivo | Descrição | Como Abrir |
|---------|-----------|-----------|
| [`safework_diagrams.drawio`](./safework_diagrams.drawio) | Diagramas completos (Arquitetura, Classes, ER, API, Fluxo) | Abrir em [draw.io](https://app.diagrams.net) |
| [`dicionario_de_dados.csv`](./dicionario_de_dados.csv) | Dicionário de dados completo com todas as entidades, campos, tipos e restrições | Abrir com Excel ou Google Sheets |
| [Documentação MkDocs](http://localhost:8000) | Documentação navegável em HTML | `pip install mkdocs && mkdocs serve` |

### Diagrams.net — Como importar o Draw.io

1. Acesse [https://app.diagrams.net](https://app.diagrams.net)
2. Clique em **File → Open from → Device**
3. Selecione o arquivo `documentation/safework_diagrams.drawio`
4. O diagrama abrirá com **5 páginas**:
   - Página 1: Arquitetura Geral do Sistema
   - Página 2: Diagrama de Classes (POO)
   - Página 3: Diagrama ER (Entidade-Relacionamento)
   - Página 4: Mapa de Rotas da API REST
   - Página 5: Fluxo de Navegação Frontend (SPA)

### Google Sheets — Como importar o CSV

1. Acesse [https://sheets.google.com](https://sheets.google.com)
2. Crie uma nova planilha
3. **Arquivo → Importar → Fazer upload**
4. Selecione `documentation/dicionario_de_dados.csv`
5. Separador: vírgula (`,`)

---

## Stack Técnica

| Camada | Tecnologia | Justificativa |
|--------|-----------|---------------|
| **Backend Runtime** | Node.js (JavaScript puro) | Sem dependências, sem frameworks |
| **Servidor HTTP** | `node:http` (nativo) | Zero dependências externas |
| **Frontend** | HTML5 + CSS3 Vanilla + JavaScript ES6+ | Sem frameworks conforme requisito |
| **Estilo/Design** | CSS Custom Properties (variáveis) | Design system com tokens para temas |
| **Layout** | CSS Grid + Flexbox | Responsividade sem bibliotecas |
| **Armazenamento** | In-Memory (Arrays JS) | Sem banco de dados conforme requisito |
| **Padrão Arquitetural** | MVC simplificado (Model/Controller/View) | Separação clara de responsabilidades |
| **Padrão OO** | POO com Classes ES6 | Encapsulamento e métodos de negócio |
| **Acessibilidade** | WCAG 2.1 AA + WAI-ARIA | Conformidade W3C |

---

## Diagrama de Relacionamentos (Simplificado)

```
SETOR ──────────┬──── COLABORADOR ────┬──── ENTREGA_EPI ──── EPI
                │         │           │
                │         ├──── ACIDENTE
                │         │
                │         ├──── EXAME_MEDICO
                │         │
                │         └──── PARTICIPACAO_TREINAMENTO ──── TREINAMENTO
                │
                └──── ACIDENTE (setorId)
                └──── INSPECAO (setorId)
```

---

© 2026 SafeWork — Sistema de Controle de Saúde e Segurança do Trabalho  
Desenvolvido conforme padrões W3C e WCAG 2.1 AA
