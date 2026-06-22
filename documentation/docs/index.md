# 🛡️ SafeWork — Documentação Técnica

Bem-vindo à documentação oficial do **SafeWork**, o sistema digital de Saúde e Segurança do Trabalho.

---

## O que é o SafeWork?

O SafeWork é uma aplicação web SPA (Single Page Application) desenvolvida com **JavaScript puro** (Node.js no backend, HTML/CSS/JS vanilla no frontend) para digitalizar o controle de SST de empresas industriais.

## Navegação Rápida

| Seção | Descrição |
|-------|-----------|
| [Arquitetura](architecture.md) | Diagrama de camadas, estrutura de arquivos e padrões |
| [API REST](api.md) | Todos os endpoints, exemplos de request/response |
| [Dicionário de Dados](data_dictionary.md) | Todas as entidades com campos, tipos e restrições |
| [Regras de Negócio](business_rules.md) | Regras de validação e lógica de negócio |
| [Acessibilidade](accessibility.md) | Conformidade WCAG 2.1 AA e funcionalidades |

## Acesso Rápido

- **Aplicação**: [http://localhost:3000](http://localhost:3000)
- **Diagrama Draw.io**: `documentation/safework_diagrams.drawio` → [app.diagrams.net](https://app.diagrams.net)
- **Dicionário de Dados**: `documentation/dicionario_de_dados.csv` (abrir com Excel ou Google Sheets)

## Início Rápido

```bash
# Inicie o servidor Node.js
node backend/server.js

# Acesse no navegador
# http://localhost:3000

# Execute os testes
node backend/test.js
```

!!! info "Sem dependências externas"
    O projeto não usa nenhum framework ou biblioteca de terceiros. Apenas Node.js nativo e HTML/CSS/JavaScript padrão.

!!! warning "Armazenamento in-memory"
    Os dados são mantidos em memória RAM. Reiniciar o servidor reinicia os dados com os registros de exemplo iniciais.
