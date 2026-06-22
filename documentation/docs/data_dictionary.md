# Dicionário de Dados

Documentação completa de todas as entidades, campos, tipos e restrições do sistema SafeWork.

> O dicionário completo em formato tabular também está disponível em [`dicionario_dados.xlsx`](./dicionario_dados.xlsx) (formato nativo do Microsoft Excel).

---

## Convenções

| Símbolo | Significado |
|---------|------------|
| 🔑 PK | Chave primária (Primary Key) |
| 🔗 FK | Chave estrangeira (Foreign Key) |
| ✅ | Campo obrigatório |
| ❌ | Campo opcional (tem valor padrão) |
| `Auto` | Gerado automaticamente pelo sistema |

---

## COLABORADOR

**Tabela interna**: `colaboradores` | **Classe**: `Colaborador` | **Rota**: `/api/colaboradores`

| Campo | Tipo | Obrig. | Padrão | Domínio | Descrição |
|-------|------|--------|--------|---------|-----------|
| 🔑 `id` | number | ✅ Auto | Auto | ≥ 1, único | Identificador único |
| `nome` | string | ✅ | — | max 150 chars | Nome completo |
| `cpf` | string | ✅ | — | 11 dígitos, único | CPF (formatado `000.000.000-00` no JSON) |
| 🔗 `cargoId` | number | ✅ | — | FK → Cargo.id | Cargo atual |
| 🔗 `setorId` | number | ✅ | — | FK → Setor.id | Setor de lotação |
| `dataAdmissao` | string | ✅ | — | `YYYY-MM-DD` | Data de admissão |
| `status` | enum | ❌ | `'Ativo'` | `'Ativo'` \| `'Inativo'` | Situação funcional |

**Métodos da classe:**

- `atualizarStatus(novoStatus)` — valida e atualiza status; retorna `boolean`
- `toJSON()` — formata CPF com máscara e retorna objeto serializável

---

## SETOR

**Tabela interna**: `setores` | **Classe**: `Setor` | **Rota**: `/api/setores`

| Campo | Tipo | Obrig. | Padrão | Domínio | Descrição |
|-------|------|--------|--------|---------|-----------|
| 🔑 `id` | number | ✅ Auto | Auto | ≥ 1, único | Identificador único |
| `nome` | string | ✅ | — | max 100 chars | Nome do setor |
| `responsavel` | string | ✅ | — | max 150 chars | Nome do responsável |
| `localizacao` | string | ✅ | — | max 200 chars | Localização física |

**Métodos da classe:**

- `atualizarDados(nome, responsavel, localizacao)` — atualiza apenas campos fornecidos

---

## CARGO

**Tabela interna**: `cargos` | **Classe**: `Cargo` | **Rota**: `/api/cargos`

| Campo | Tipo | Obrig. | Padrão | Domínio | Descrição |
|-------|------|--------|--------|---------|-----------|
| 🔑 `id` | number | ✅ Auto | Auto | ≥ 1, único | Identificador único |
| `nome` | string | ✅ | — | max 100 chars | Nome do cargo |
| `descricao` | string | ✅ | — | texto livre | Atividades e responsabilidades |
| `nivelRisco` | enum | ❌ | `'Baixo'` | `'Baixo'` \| `'Médio'` \| `'Alto'` | Risco ocupacional (NR-4) |

**Métodos da classe:**

- `obterDescricaoCompleta()` — retorna string `"${nome} (${nivelRisco}) - ${descricao}"`

---

## EPI

**Tabela interna**: `epis` | **Classe**: `Epi` | **Rota**: `/api/epis`

| Campo | Tipo | Obrig. | Padrão | Domínio | Descrição |
|-------|------|--------|--------|---------|-----------|
| 🔑 `id` | number | ✅ Auto | Auto | ≥ 1, único | Identificador único |
| `nome` | string | ✅ | — | max 150 chars | Nome do equipamento |
| `descricao` | string | ✅ | — | texto livre | Especificação técnica |
| `certificadoAprovacao` | string | ✅ | — | Número CA (MTE) | CA emitido pelo Ministério do Trabalho |
| `validadeCA` | string | ✅ | — | `YYYY-MM-DD` | Vencimento do Certificado de Aprovação |
| `quantidadeEstoque` | number | ❌ | `0` | inteiro ≥ 0 | Quantidade em estoque (auto-gerenciado) |

**Métodos da classe:**

- `atualizarEstoque(quantidade)` — soma/subtrai do estoque; não permite negativo; retorna `boolean`
- `estaVencido(dataReferencia)` — compara `validadeCA` com data de referência; retorna `boolean`

---

## ENTREGA_EPI

**Tabela interna**: `entregasEpi` | **Classe**: `EntregaEpi` | **Rota**: `/api/entregas-epi`

!!! warning "Regras especiais"
    Criar uma EntregaEpi valida o estoque e decrementa automaticamente.
    Deletar uma EntregaEpi com `status='Entregue'` repõe o estoque.
    Atualizar para `dataDevolucao` definida repõe o estoque.

| Campo | Tipo | Obrig. | Padrão | Domínio | Descrição |
|-------|------|--------|--------|---------|-----------|
| 🔑 `id` | number | ✅ Auto | Auto | ≥ 1, único | Identificador único |
| 🔗 `colaboradorId` | number | ✅ | — | FK → Colaborador.id | Colaborador que recebeu |
| 🔗 `epiId` | number | ✅ | — | FK → Epi.id | EPI entregue |
| `dataEntrega` | string | ✅ | — | `YYYY-MM-DD` | Data da entrega |
| `quantidade` | number | ❌ | `1` | inteiro ≥ 1 | Unidades entregues |
| `validadeUsoDias` | number | ❌ | `180` | inteiro ≥ 1 | Vida útil em dias |
| `dataDevolucao` | string\|null | ❌ | `null` | `YYYY-MM-DD` ou `null` | Data de devolução |
| `status` | enum | ❌ | `'Entregue'` | `'Entregue'` \| `'Devolvido'` \| `'Expirado'` | Situação atual |

**Métodos da classe:**

- `registrarDevolucao(dataDevolucao)` — define `dataDevolucao` e muda `status` para `'Devolvido'`
- `estaExpirada(dataReferencia)` — calcula `dataEntrega + validadeUsoDias` vs. data atual; se expirado define `status='Expirado'`

---

## ACIDENTE

**Tabela interna**: `acidentes` | **Classe**: `Acidente` | **Rota**: `/api/acidentes`

| Campo | Tipo | Obrig. | Padrão | Domínio | Descrição |
|-------|------|--------|--------|---------|-----------|
| 🔑 `id` | number | ✅ Auto | Auto | ≥ 1, único | Identificador único |
| 🔗 `colaboradorId` | number | ✅ | — | FK → Colaborador.id | Colaborador envolvido |
| 🔗 `setorId` | number | ✅ | — | FK → Setor.id | Setor do acidente |
| `dataOcorrencia` | string | ✅ | — | `YYYY-MM-DD` | Data do acidente |
| `descricao` | string | ✅ | — | texto livre | Descrição detalhada |
| `gravidade` | enum | ❌ | `'Leve'` | `'Leve'` \| `'Moderada'` \| `'Grave'` | Classificação (NR-4) |
| `providenciasTomadas` | string | ❌ | `''` | texto livre | Ações corretivas tomadas |

**Métodos da classe:**

- `registrarProvidencias(texto)` — valida e define o texto das providências

---

## EXAME_MEDICO

**Tabela interna**: `examesMedicos` | **Classe**: `ExameMedico` | **Rota**: `/api/exames`

| Campo | Tipo | Obrig. | Padrão | Domínio | Descrição |
|-------|------|--------|--------|---------|-----------|
| 🔑 `id` | number | ✅ Auto | Auto | ≥ 1, único | Identificador único |
| 🔗 `colaboradorId` | number | ✅ | — | FK → Colaborador.id | Colaborador examinado |
| `tipoExame` | enum | ✅ | — | `'Admissional'` \| `'Periódico'` \| `'Demissional'` \| `'Retorno ao Trabalho'` | Tipo conforme NR-7 |
| `dataRealizacao` | string | ✅ | — | `YYYY-MM-DD` | Data do exame |
| `resultado` | enum | ❌ | `'Apto'` | `'Apto'` \| `'Inapto'` | Laudo do exame |
| `observacoes` | string | ❌ | `''` | texto livre | Observações clínicas do médico |

**Métodos da classe:**

- `atualizarResultado(resultado, observacoes)` — valida enum e atualiza resultado + observações

---

## TREINAMENTO

**Tabela interna**: `treinamentos` | **Classe**: `Treinamento` | **Rota**: `/api/treinamentos`

| Campo | Tipo | Obrig. | Padrão | Domínio | Descrição |
|-------|------|--------|--------|---------|-----------|
| 🔑 `id` | number | ✅ Auto | Auto | ≥ 1, único | Identificador único |
| `nome` | string | ✅ | — | max 200 chars | Nome (ex: NR 12) |
| `descricao` | string | ✅ | — | texto livre | Ementa / conteúdo |
| `cargaHoraria` | number | ❌ | `8` | inteiro ≥ 1 | Horas totais |
| `validadeMeses` | number | ❌ | `12` | inteiro ≥ 1 | Validade (para reciclagem) |

**Métodos da classe:**

- `calcularProximaReciclagem(dataUltimoTreinamento)` — soma `validadeMeses` à data; retorna `YYYY-MM-DD`

---

## PARTICIPACAO_TREINAMENTO

**Tabela interna**: `participacoesTreinamentos` | **Classe**: `ParticipacaoTreinamento` | **Rota**: `/api/participacoes`

| Campo | Tipo | Obrig. | Padrão | Domínio | Descrição |
|-------|------|--------|--------|---------|-----------|
| 🔑 `id` | number | ✅ Auto | Auto | ≥ 1, único | Identificador único |
| 🔗 `colaboradorId` | number | ✅ | — | FK → Colaborador.id | Colaborador participante |
| 🔗 `treinamentoId` | number | ✅ | — | FK → Treinamento.id | Treinamento realizado |
| `dataRealizacao` | string | ✅ | — | `YYYY-MM-DD` | Data de realização |
| `status` | enum | ❌ | `'Pendente'` | `'Aprovado'` \| `'Reprovado'` \| `'Pendente'` | Resultado da participação |

**Métodos da classe:**

- `atualizarStatus(novoStatus)` — valida enum e atualiza status; retorna `boolean`

---

## INSPECAO

**Tabela interna**: `inspecoes` | **Classe**: `Inspecao` | **Rota**: `/api/inspecoes`

| Campo | Tipo | Obrig. | Padrão | Domínio | Descrição |
|-------|------|--------|--------|---------|-----------|
| 🔑 `id` | number | ✅ Auto | Auto | ≥ 1, único | Identificador único |
| 🔗 `setorId` | number | ✅ | — | FK → Setor.id | Setor inspecionado |
| `dataInspecao` | string | ✅ | — | `YYYY-MM-DD` | Data da inspeção |
| `itensAvaliados` | Array | ❌ | `[]` | `[{nome: string, aprovado: boolean}]` | Checklist de itens |
| `status` | enum | ❌ | `'Aprovado'` | `'Aprovado'` \| `'Reprovado com Pendências'` | Status geral (auto-calculado) |
| `observacoes` | string | ❌ | `''` | texto livre | Não conformidades identificadas |

**Métodos da classe:**

- `adicionarItemAvaliado(nomeItem, aprovado)` — adiciona item ao array e recalcula status
- `definirStatusFinal()` — se qualquer item tiver `aprovado=false` → `'Reprovado com Pendências'`

---

## Diagrama de Relacionamentos (Modelo de Classes)

```mermaid
classDiagram
    %% Relações de Associação e Agregação
    Setor "1" o-- "*" Colaborador : possui
    Cargo "1" o-- "*" Colaborador : exerce
    Colaborador "1" -- "*" EntregaEpi : recebe
    Epi "1" -- "*" EntregaEpi : entregue em
    Colaborador "1" -- "*" Acidente : envolvido em
    Setor "1" -- "*" Acidente : ocorre no
    Colaborador "1" -- "*" ExameMedico : realiza
    Setor "1" -- "*" Inspecao : auditado em
    Colaborador "1" -- "*" ParticipacaoTreinamento : realiza
    Treinamento "1" -- "*" ParticipacaoTreinamento : possui

    class Colaborador {
        -String id
        -String nome
        -String cpf
        -String cargoId
        -String setorId
        -Date dataAdmissao
        -String status
        +atualizarStatus(novoStatus) boolean
        +toJSON() Object
    }

    class Cargo {
        -String id
        -String nome
        -String descricao
        -String nivelRisco
        +obterDescricaoCompleta() String
    }

    class Setor {
        -String id
        -String nome
        -String responsavel
        -String localizacao
        +atualizarDados(nome, responsavel, localizacao) void
    }

    class Epi {
        -String id
        -String nome
        -String descricao
        -String certificadoAprovacao
        -Date validadeCA
        -int quantidadeEstoque
        +atualizarEstoque(quantidade) boolean
        +estaVencido(dataReferencia) boolean
    }

    class EntregaEpi {
        -String id
        -String colaboradorId
        -String epiId
        -Date dataEntrega
        -int quantidade
        -int validadeUsoDias
        -Date dataDevolucao
        -String status
        +registrarDevolucao(dataDevolucao) boolean
        +estaExpirada(dataReferencia) boolean
    }

    class Acidente {
        -String id
        -String colaboradorId
        -String setorId
        -Date dataOcorrencia
        -String descricao
        -String gravidade
        -String providenciasTomadas
        +registrarProvidencias(texto) boolean
    }

    class ExameMedico {
        -String id
        -String colaboradorId
        -String tipoExame
        -Date dataRealizacao
        -String resultado
        -String observacoes
        +atualizarResultado(resultado, observacoes) boolean
    }

    class Inspecao {
        -String id
        -String setorId
        -Date dataInspecao
        -Array itensAvaliados
        -String status
        -String observacoes
        +adicionarItemAvaliado(nomeItem, aprovado) boolean
        +definirStatusFinal() String
    }

    class Treinamento {
        -String id
        -String nome
        -String descricao
        -int cargaHoraria
        -int validadeMeses
        +calcularProximaReciclagem(dataUltimoTreinamento) String
    }

    class ParticipacaoTreinamento {
        -String id
        -String colaboradorId
        -String treinamentoId
        -Date dataRealizacao
        -String status
        +atualizarStatus(novoStatus) boolean
    }
```
