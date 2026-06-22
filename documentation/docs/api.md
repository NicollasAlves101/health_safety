# API REST — Referência Completa

**Base URL**: `http://localhost:3000`  
**Formato de dados**: JSON (`Content-Type: application/json`)  
**CORS**: Habilitado para todas as origens (`*`)

---

## Recursos CRUD

Todos os recursos seguem o padrão RESTful:

| Padrão | Ação |
|--------|------|
| `GET /api/{recurso}` | Lista todos |
| `GET /api/{recurso}/:id` | Busca por ID |
| `POST /api/{recurso}` | Cria novo |
| `PUT /api/{recurso}/:id` | Atualiza existente |
| `DELETE /api/{recurso}/:id` | Remove |

---

## Colaboradores — `/api/colaboradores`

=== "GET (Listar)"
    ```http
    GET /api/colaboradores HTTP/1.1
    ```
    **Resposta 200:**
    ```json
    [
      {
        "id": 1,
        "nome": "Carlos Eduardo Silva",
        "cpf": "123.456.789-01",
        "cargoId": 1,
        "setorId": 1,
        "dataAdmissao": "2024-01-10",
        "status": "Ativo"
      }
    ]
    ```

=== "POST (Criar)"
    ```http
    POST /api/colaboradores HTTP/1.1
    Content-Type: application/json

    {
      "nome": "João Silva",
      "cpf": "98765432100",
      "cargoId": 2,
      "setorId": 1,
      "dataAdmissao": "2026-06-15",
      "status": "Ativo"
    }
    ```
    **Resposta 201:** objeto criado com `id` gerado.

=== "PUT (Atualizar)"
    ```http
    PUT /api/colaboradores/1 HTTP/1.1
    Content-Type: application/json

    {
      "status": "Inativo"
    }
    ```
    **Resposta 200:** objeto atualizado.

=== "DELETE (Remover)"
    ```http
    DELETE /api/colaboradores/1 HTTP/1.1
    ```
    **Resposta 200:**
    ```json
    { "sucesso": true }
    ```

---

## Setores — `/api/setores`

=== "POST (Criar)"
    ```json
    {
      "nome": "Qualidade",
      "responsavel": "Ana Paula Reis",
      "localizacao": "Prédio B - Sala 12"
    }
    ```

---

## Cargos — `/api/cargos`

=== "POST (Criar)"
    ```json
    {
      "nome": "Técnico de Segurança",
      "descricao": "Fiscalização e orientação sobre normas de segurança.",
      "nivelRisco": "Médio"
    }
    ```

---

## EPIs — `/api/epis`

=== "POST (Criar)"
    ```json
    {
      "nome": "Luva de Raspa",
      "descricao": "Proteção para mãos em trabalhos com materiais cortantes.",
      "certificadoAprovacao": "12345",
      "validadeCA": "2027-12-31",
      "quantidadeEstoque": 100
    }
    ```

---

## Entregas de EPI — `/api/entregas-epi`

!!! warning "Regra de Estoque"
    O sistema valida automaticamente se há estoque disponível antes de criar a entrega.
    Se insuficiente, retorna **HTTP 400**.

=== "POST (Criar Entrega)"
    ```json
    {
      "colaboradorId": 1,
      "epiId": 2,
      "dataEntrega": "2026-06-15",
      "quantidade": 2,
      "validadeUsoDias": 180
    }
    ```

=== "PUT (Registrar Devolução)"
    ```json
    {
      "dataDevolucao": "2026-07-20"
    }
    ```
    !!! info "Automático"
        O campo `status` muda para `"Devolvido"` e o estoque do EPI é reposto automaticamente.

---

## Acidentes — `/api/acidentes`

=== "POST (Criar)"
    ```json
    {
      "colaboradorId": 3,
      "setorId": 2,
      "dataOcorrencia": "2026-06-10",
      "descricao": "Queda de objeto de prateleira alta.",
      "gravidade": "Moderada",
      "providenciasTomadas": "Revisão do procedimento de empilhamento. DDS realizado."
    }
    ```

---

## Exames Médicos — `/api/exames`

=== "POST (Criar)"
    ```json
    {
      "colaboradorId": 2,
      "tipoExame": "Periódico",
      "dataRealizacao": "2026-06-15",
      "resultado": "Apto",
      "observacoes": "Sem restrições. Apto para todas as atividades."
    }
    ```

Tipos válidos: `"Admissional"`, `"Periódico"`, `"Demissional"`, `"Retorno ao Trabalho"`

---

## Treinamentos — `/api/treinamentos`

=== "POST (Criar)"
    ```json
    {
      "nome": "NR 6 - Uso de EPI",
      "descricao": "Obrigatoriedade, uso correto e conservação dos EPIs.",
      "cargaHoraria": 4,
      "validadeMeses": 12
    }
    ```

---

## Participações — `/api/participacoes`

=== "POST (Criar)"
    ```json
    {
      "colaboradorId": 1,
      "treinamentoId": 2,
      "dataRealizacao": "2026-06-15",
      "status": "Aprovado"
    }
    ```

Status válidos: `"Aprovado"`, `"Reprovado"`, `"Pendente"`

---

## Inspeções — `/api/inspecoes`

=== "POST (Criar)"
    ```json
    {
      "setorId": 2,
      "dataInspecao": "2026-06-15",
      "itensAvaliados": [
        { "nome": "EPIs em uso por todos", "aprovado": true },
        { "nome": "Extintores acessíveis", "aprovado": true },
        { "nome": "Saídas de emergência desobstruídas", "aprovado": false }
      ],
      "observacoes": "Corredor de emergência bloqueado por caixas."
    }
    ```
    !!! info "Status automático"
        Como há um item `aprovado: false`, o `status` será definido automaticamente como `"Reprovado com Pendências"`.

---

## Relatórios Especiais

### `GET /api/relatorios/estatisticas`

Retorna todos os KPIs para o dashboard principal.

**Resposta 200:**
```json
{
  "colaboradores": { "total": 5, "ativos": 4, "inativos": 1 },
  "epis": { "totalTipos": 4, "totalEstoque": 192, "caVencidos": 1 },
  "entregas": { "total": 4, "expiradas": 1 },
  "acidentes": { "total": 2, "graves": 0 },
  "exames": { "total": 4, "inaptos": 0 },
  "inspecoes": { "total": 2, "aprovadas": 1, "reprovadasComPendencia": 1 },
  "treinamentos": { "totalTipos": 3, "participacoesAprovadas": 3, "participacoesPendentes": 1 }
}
```

### `GET /api/relatorios/acidentes`

Retorna acidentes agrupados por setor.

```json
[
  {
    "setorId": 1,
    "setorNome": "Produção",
    "quantidadeAcidentes": 1,
    "acidentes": [
      {
        "id": 1,
        "colaboradorNome": "Carlos Eduardo Silva",
        "data": "2026-03-10",
        "gravidade": "Leve",
        "descricao": "...",
        "providencias": "..."
      }
    ]
  }
]
```

### `GET /api/relatorios/treinamentos`

Retorna lista de treinamentos pendentes ou expirados por colaborador ativo.

```json
[
  {
    "colaboradorId": 1,
    "colaboradorNome": "Carlos Eduardo Silva",
    "treinamentoId": 1,
    "treinamentoNome": "NR 12 - Segurança em Máquinas",
    "statusNecessidade": "Expirado (Reciclagem Necessária)",
    "dataRealizacao": "2025-08-10",
    "validadeMeses": 12
  }
]
```

---

## Códigos de Status HTTP

| Código | Significado |
|--------|------------|
| `200 OK` | Operação realizada com sucesso |
| `201 Created` | Registro criado com sucesso |
| `204 No Content` | Preflight CORS aceito |
| `400 Bad Request` | Dados inválidos (ex: estoque insuficiente, JSON malformado) |
| `404 Not Found` | Recurso ou endpoint não encontrado |
| `405 Method Not Allowed` | Método HTTP não suportado para a rota |
| `500 Internal Server Error` | Erro inesperado no servidor |

## Formato de Erro

Todas as respostas de erro seguem o padrão:

```json
{
  "erro": "Descrição do problema ocorrido"
}
```
