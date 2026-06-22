# Estrutura do Banco de Dados

O banco de dados do **Health & Safety** é fortemente normalizado e projetado para manter a consistência através de restrições relacionais (Chaves Estrangeiras simuladas).

Abaixo estão listadas as principais entidades:

## Tabelas Principais

1. **Colaboradores** (`colaboradores`)
    - Chave Primária: `id`
    - Relações: Pertence a um **Setor** (`setorId`) e possui um **Cargo** (`cargoId`).
    - Atributos: Nome, CPF, Data de Admissão, Status.

2. **Setores** (`setores`)
    - Chave Primária: `id`
    - Atributos: Nome, Responsável, Localização.

3. **Cargos** (`cargos`)
    - Chave Primária: `id`
    - Atributos: Nome, Descrição, Nível de Risco.

4. **EPIs** (`epis`)
    - Chave Primária: `id`
    - Atributos: Nome, Descrição, Certificado de Aprovação (CA), Validade do CA, Quantidade em Estoque.

5. **Entregas de EPI** (`entregasEpi`)
    - Tabela associativa entre Colaborador e EPI.
    - Chaves Estrangeiras: `colaboradorId`, `epiId`.
    - Controle de validade do uso, quantidade entregue e devoluções.

6. **Acidentes** (`acidentes`)
    - Chaves Estrangeiras: `colaboradorId`, `setorId`.
    - Atributos: Data da Ocorrência, Descrição, Gravidade (Leve, Moderada, Grave), Providências Tomadas.

7. **Treinamentos** (`treinamentos`) e **Participações** (`participacoesTreinamentos`)
    - Um treinamento (NR) possui Carga Horária e Validade em meses.
    - A tabela de participações liga o colaborador ao treinamento, registrando a data de realização e o status (Aprovado, Pendente, etc.), para cálculo automático da data de renovação.

8. **Exames Médicos** (`examesMedicos`)
    - Associado a um Colaborador.
    - Atributos: Tipo de Exame (Admissional, Demissional, Periódico), Data, Resultado, Observações.

9. **Inspeções** (`inspecoes`)
    - Associadas a um Setor.
    - Avaliam múltiplos itens de conformidade e geram um status final (Aprovado, Reprovado).

> Para um detalhamento completo dos tipos de dados, chaves e restrições, consulte o arquivo **`dicionario_dados.xlsx`** gerado na pasta `documentation`. Também disponibilizamos um Diagrama Entidade-Relacionamento no arquivo **`diagrama_er.drawio`**.

## Diagrama de Classes (Modelo de Dados)

Abaixo está o diagrama de classes completo contendo as principais entidades, seus atributos, métodos e relacionamentos no sistema Health & Safety. Pode ser renderizado usando o suporte a **Mermaid** do MkDocs ou importado diretamente no [app.diagrams.net](https://app.diagrams.net/).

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
