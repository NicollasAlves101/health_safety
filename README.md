# Health & Safety

## Diagrama de Classes (Modelo de Dados)

O diagrama abaixo representa as classes e suas relações no sistema Health & Safety.
Este código pode ser copiado e colado em plataformas como [app.diagrams.net](https://app.diagrams.net/) (Mermaid) para visualização.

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
