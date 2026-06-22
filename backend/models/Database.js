const Colaborador = require('./Colaborador');
const Setor = require('./Setor');
const Cargo = require('./Cargo');
const Epi = require('./Epi');
const EntregaEpi = require('./EntregaEpi');
const Acidente = require('./Acidente');
const ExameMedico = require('./ExameMedico');
const Treinamento = require('./Treinamento');
const ParticipacaoTreinamento = require('./ParticipacaoTreinamento');
const Inspecao = require('./Inspecao');

class Database {
  constructor() {
    this.tabelas = {
      colaboradores: [],
      setores: [],
      cargos: [],
      epis: [],
      entregasEpi: [],
      acidentes: [],
      examesMedicos: [],
      treinamentos: [],
      participacoesTreinamentos: [],
      inspecoes: []
    };

    this.proximoId = {
      colaboradores: 1,
      setores: 1,
      cargos: 1,
      epis: 1,
      entregasEpi: 1,
      acidentes: 1,
      examesMedicos: 1,
      treinamentos: 1,
      participacoesTreinamentos: 1,
      inspecoes: 1
    };

    this._inicializarDados();
  }

  // Mapeia o nome da tabela para a classe correspondente
  _obterClasse(tabela) {
    const mapeamento = {
      colaboradores: Colaborador,
      setores: Setor,
      cargos: Cargo,
      epis: Epi,
      entregasEpi: EntregaEpi,
      acidentes: Acidente,
      examesMedicos: ExameMedico,
      treinamentos: Treinamento,
      participacoesTreinamentos: ParticipacaoTreinamento,
      inspecoes: Inspecao
    };
    return mapeamento[tabela];
  }

  // Métodos CRUD genéricos
  criar(tabela, dados) {
    if (!this.tabelas[tabela]) {
      throw new Error(`Tabela '${tabela}' não existe no banco de dados.`);
    }

    const Classe = this._obterClasse(tabela);
    const id = this.proximoId[tabela]++;
    
    let instancia;
    if (tabela === 'colaboradores') {
      instancia = new Classe(id, dados.nome, dados.cpf, Number(dados.cargoId), Number(dados.setorId), dados.dataAdmissao, dados.status);
    } else if (tabela === 'setores') {
      instancia = new Classe(id, dados.nome, dados.responsavel, dados.localizacao);
    } else if (tabela === 'cargos') {
      instancia = new Classe(id, dados.nome, dados.descricao, dados.nivelRisco);
    } else if (tabela === 'epis') {
      instancia = new Classe(id, dados.nome, dados.descricao, dados.certificadoAprovacao, dados.validadeCA, Number(dados.quantidadeEstoque));
    } else if (tabela === 'entregasEpi') {
      instancia = new Classe(id, Number(dados.colaboradorId), Number(dados.epiId), dados.dataEntrega, Number(dados.quantidade), Number(dados.validadeUsoDias), dados.dataDevolucao, dados.status);
    } else if (tabela === 'acidentes') {
      instancia = new Classe(id, Number(dados.colaboradorId), Number(dados.setorId), dados.dataOcorrencia, dados.descricao, dados.gravidade, dados.providenciasTomadas);
    } else if (tabela === 'examesMedicos') {
      instancia = new Classe(id, Number(dados.colaboradorId), dados.tipoExame, dados.dataRealizacao, dados.resultado, dados.observacoes);
    } else if (tabela === 'treinamentos') {
      instancia = new Classe(id, dados.nome, dados.descricao, Number(dados.cargaHoraria), Number(dados.validadeMeses));
    } else if (tabela === 'participacoesTreinamentos') {
      instancia = new Classe(id, Number(dados.colaboradorId), Number(dados.treinamentoId), dados.dataRealizacao, dados.status);
    } else if (tabela === 'inspecoes') {
      instancia = new Classe(id, Number(dados.setorId), dados.dataInspecao, dados.itensAvaliados, dados.status, dados.observacoes);
    }

    this.tabelas[tabela].push(instancia);
    return instancia;
  }

  ler(tabela, id) {
    if (!this.tabelas[tabela]) return null;
    return this.tabelas[tabela].find(item => item.id === Number(id)) || null;
  }

  lerTodos(tabela) {
    if (!this.tabelas[tabela]) return [];
    return this.tabelas[tabela];
  }

  atualizar(tabela, id, novosDados) {
    const registro = this.ler(tabela, id);
    if (!registro) return false;

    // Atualiza com base na tabela usando lógica POO ou atribuição direta
    if (tabela === 'colaboradores') {
      registro.nome = novosDados.nome || registro.nome;
      registro.cpf = novosDados.cpf || registro.cpf;
      registro.cargoId = Number(novosDados.cargoId) || registro.cargoId;
      registro.setorId = Number(novosDados.setorId) || registro.setorId;
      registro.dataAdmissao = novosDados.dataAdmissao || registro.dataAdmissao;
      if (novosDados.status) {
        registro.atualizarStatus(novosDados.status);
      }
    } else if (tabela === 'setores') {
      registro.atualizarDados(novosDados.nome, novosDados.responsavel, novosDados.localizacao);
    } else if (tabela === 'cargos') {
      registro.nome = novosDados.nome || registro.nome;
      registro.descricao = novosDados.descricao || registro.descricao;
      registro.nivelRisco = novosDados.nivelRisco || registro.nivelRisco;
    } else if (tabela === 'epis') {
      registro.nome = novosDados.nome || registro.nome;
      registro.descricao = novosDados.descricao || registro.descricao;
      registro.certificadoAprovacao = novosDados.certificadoAprovacao || registro.certificadoAprovacao;
      registro.validadeCA = novosDados.validadeCA || registro.validadeCA;
      if (novosDados.quantidadeEstoque !== undefined) {
        registro.quantidadeEstoque = Number(novosDados.quantidadeEstoque);
      }
    } else if (tabela === 'entregasEpi') {
      registro.colaboradorId = Number(novosDados.colaboradorId) || registro.colaboradorId;
      registro.epiId = Number(novosDados.epiId) || registro.epiId;
      registro.dataEntrega = novosDados.dataEntrega || registro.dataEntrega;
      registro.quantidade = Number(novosDados.quantidade) || registro.quantidade;
      registro.validadeUsoDias = Number(novosDados.validadeUsoDias) || registro.validadeUsoDias;
      
      if (novosDados.dataDevolucao) {
        registro.registrarDevolucao(novosDados.dataDevolucao);
      } else if (novosDados.status) {
        registro.status = novosDados.status;
      }
    } else if (tabela === 'acidentes') {
      registro.colaboradorId = Number(novosDados.colaboradorId) || registro.colaboradorId;
      registro.setorId = Number(novosDados.setorId) || registro.setorId;
      registro.dataOcorrencia = novosDados.dataOcorrencia || registro.dataOcorrencia;
      registro.descricao = novosDados.descricao || registro.descricao;
      registro.gravidade = novosDados.gravidade || registro.gravidade;
      if (novosDados.providenciasTomadas !== undefined) {
        registro.registrarProvidencias(novosDados.providenciasTomadas);
      }
    } else if (tabela === 'examesMedicos') {
      registro.colaboradorId = Number(novosDados.colaboradorId) || registro.colaboradorId;
      registro.tipoExame = novosDados.tipoExame || registro.tipoExame;
      registro.dataRealizacao = novosDados.dataRealizacao || registro.dataRealizacao;
      if (novosDados.resultado) {
        registro.atualizarResultado(novosDados.resultado, novosDados.observacoes);
      }
    } else if (tabela === 'treinamentos') {
      registro.nome = novosDados.nome || registro.nome;
      registro.descricao = novosDados.descricao || registro.descricao;
      registro.cargaHoraria = Number(novosDados.cargaHoraria) || registro.cargaHoraria;
      registro.validadeMeses = Number(novosDados.validadeMeses) || registro.validadeMeses;
    } else if (tabela === 'participacoesTreinamentos') {
      registro.colaboradorId = Number(novosDados.colaboradorId) || registro.colaboradorId;
      registro.treinamentoId = Number(novosDados.treinamentoId) || registro.treinamentoId;
      registro.dataRealizacao = novosDados.dataRealizacao || registro.dataRealizacao;
      if (novosDados.status) {
        registro.atualizarStatus(novosDados.status);
      }
    } else if (tabela === 'inspecoes') {
      registro.setorId = Number(novosDados.setorId) || registro.setorId;
      registro.dataInspecao = novosDados.dataInspecao || registro.dataInspecao;
      if (novosDados.itensAvaliados) {
        registro.itensAvaliados = novosDados.itensAvaliados;
        registro.definirStatusFinal();
      }
      registro.observacoes = novosDados.observacoes !== undefined ? novosDados.observacoes : registro.observacoes;
    }

    return true;
  }

  deletar(tabela, id) {
    if (!this.tabelas[tabela]) return false;
    const index = this.tabelas[tabela].findIndex(item => item.id === Number(id));
    if (index === -1) return false;

    // Se deletar um colaborador, podemos inativar ou remover. Vamos remover fisicamente do array simulado.
    // Também ajusta o estoque se deletar uma entrega de EPI
    if (tabela === 'entregasEpi') {
      const entrega = this.tabelas[tabela][index];
      if (entrega.status === 'Entregue') {
        const epi = this.ler('epis', entrega.epiId);
        if (epi) {
          epi.atualizarEstoque(entrega.quantidade); // Devolve ao estoque
        }
      }
    }

    this.tabelas[tabela].splice(index, 1);
    return true;
  }

  // Métodos de Relatório e Estatística
  gerarRelatorioEstatistico() {
    const colaboradores = this.lerTodos('colaboradores');
    const entregas = this.lerTodos('entregasEpi');
    const epis = this.lerTodos('epis');
    const acidentes = this.lerTodos('acidentes');
    const exames = this.lerTodos('examesMedicos');
    const inspecoes = this.lerTodos('inspecoes');
    const participacoes = this.lerTodos('participacoesTreinamentos');

    // Estatísticas de Colaboradores
    const totalColaboradores = colaboradores.length;
    const colaboradoresAtivos = colaboradores.filter(c => c.status === 'Ativo').length;
    const colaboradoresInativos = totalColaboradores - colaboradoresAtivos;

    // EPIs
    const totalEpis = epis.length;
    const itensEmEstoque = epis.reduce((soma, e) => soma + e.quantidadeEstoque, 0);
    const dataAtual = new Date();
    const episComCAVencido = epis.filter(e => e.estaVencido(dataAtual)).length;
    
    // Entregas de EPIs
    // Verifica quais entregas estão expiradas
    entregas.forEach(ent => ent.estaExpirada(dataAtual));
    const totalEntregas = entregas.length;
    const entregasExpiradas = entregas.filter(ent => ent.status === 'Expirado').length;

    // Acidentes
    const totalAcidentes = acidentes.length;
    const acidentesGraves = acidentes.filter(a => a.gravidade === 'Grave').length;

    // Exames médicos
    const totalExames = exames.length;
    const examesInaptos = exames.filter(ex => ex.resultado === 'Inapto').length;

    // Inspeções
    const totalInspecoes = inspecoes.length;
    const inspecoesAprovadas = inspecoes.filter(i => i.status === 'Aprovado').length;
    const inspecoesPendentes = totalInspecoes - inspecoesAprovadas;

    // Treinamentos
    const totalTreinamentos = this.lerTodos('treinamentos').length;
    const participacoesAprovadas = participacoes.filter(p => p.status === 'Aprovado').length;
    const participacoesPendentes = participacoes.filter(p => p.status === 'Pendente').length;

    return {
      colaboradores: {
        total: totalColaboradores,
        ativos: colaboradoresAtivos,
        inativos: colaboradoresInativos
      },
      epis: {
        totalTipos: totalEpis,
        totalEstoque: itensEmEstoque,
        caVencidos: episComCAVencido
      },
      entregas: {
        total: totalEntregas,
        expiradas: entregasExpiradas
      },
      acidentes: {
        total: totalAcidentes,
        graves: acidentesGraves
      },
      exames: {
        total: totalExames,
        inaptos: examesInaptos
      },
      inspecoes: {
        total: totalInspecoes,
        aprovadas: inspecoesAprovadas,
        reprovadasComPendencia: inspecoesPendentes
      },
      treinamentos: {
        totalTipos: totalTreinamentos,
        participacoesAprovadas,
        participacoesPendentes
      }
    };
  }

  gerarRelatorioAcidentesPorSetor() {
    const acidentes = this.lerTodos('acidentes');
    const setores = this.lerTodos('setores');
    
    const relatorio = setores.map(setor => {
      const acidentesDoSetor = acidentes.filter(a => a.setorId === sectorIdMap(setor.id, a.setorId));
      return {
        setorId: setor.id,
        setorNome: setor.nome,
        quantidadeAcidentes: acidentesDoSetor.length,
        acidentes: acidentesDoSetor.map(a => {
          const colab = this.ler('colaboradores', a.colaboradorId);
          return {
            id: a.id,
            colaboradorNome: colab ? colab.nome : 'Desconhecido',
            data: a.dataOcorrencia,
            gravidade: a.gravidade,
            descricao: a.descricao,
            providencias: a.providenciasTomadas
          };
        })
      };
    });

    // Helper interno para comparação de ID seguro
    function sectorIdMap(setorId, acidSetorId) {
      return Number(setorId) === Number(acidSetorId) ? acidSetorId : -1;
    }

    return relatorio;
  }

  gerarRelatorioTreinamentosPendentes() {
    const participacoes = this.lerTodos('participacoesTreinamentos');
    const colaboradores = this.lerTodos('colaboradores').filter(c => c.status === 'Ativo');
    const treinamentos = this.lerTodos('treinamentos');

    const pendentes = [];

    colaboradores.forEach(colab => {
      treinamentos.forEach(treino => {
        // Busca se o colaborador participou deste treinamento
        const part = participacoes.find(p => p.colaboradorId === colab.id && p.treinamentoId === treino.id);
        
        let statusNecessidade = 'Pendente'; // Caso não tenha registro
        let dataRealizacao = null;

        if (part) {
          if (part.status === 'Aprovado') {
            // Verifica validade
            const dataVenc = treino.calcularProximaReciclagem(part.dataRealizacao);
            const hoje = new Date().toISOString().split('T')[0];
            if (dataVenc < hoje) {
              statusNecessidade = 'Expirado (Reciclagem Necessária)';
            } else {
              statusNecessidade = 'Regular';
            }
            dataRealizacao = part.dataRealizacao;
          } else if (part.status === 'Reprovado') {
            statusNecessidade = 'Reprovado (Refazer)';
            dataRealizacao = part.dataRealizacao;
          } else {
            statusNecessidade = 'Agendado/Pendente';
            dataRealizacao = part.dataRealizacao;
          }
        }

        if (statusNecessidade !== 'Regular') {
          pendentes.push({
            colaboradorId: colab.id,
            colaboradorNome: colab.nome,
            treinamentoId: treino.id,
            treinamentoNome: treino.nome,
            statusNecessidade,
            dataRealizacao,
            validadeMeses: treino.validadeMeses
          });
        }
      });
    });

    return pendentes;
  }

  // Preenche dados simulados para iniciar a aplicação com registros realistas
  _inicializarDados() {
    // 1. Setores
    this.criar('setores', { nome: 'Produção', responsavel: 'Roberto Oliveira', localizacao: 'Galpão A' });
    this.criar('setores', { nome: 'Logística', responsavel: 'Mariana Costa', localizacao: 'Galpão B' });
    this.criar('setores', { nome: 'Administrativo', responsavel: 'Fernanda Martins', localizacao: 'Prédio Central - Piso 2' });
    this.criar('setores', { nome: 'Manutenção', responsavel: 'Claudio Souza', localizacao: 'Oficina Mecânica' });

    // 2. Cargos
    this.criar('cargos', { nome: 'Operador de Torno', descricao: 'Operação de maquinário pesado para usinagem de peças metalúrgicas.', nivelRisco: 'Alto' });
    this.criar('cargos', { nome: 'Auxiliar de Almoxarifado', descricao: 'Movimentação e estocagem de insumos e peças.', nivelRisco: 'Médio' });
    this.criar('cargos', { nome: 'Analista de Planejamento', descricao: 'Trabalho administrativo de escritório em computador.', nivelRisco: 'Baixo' });
    this.criar('cargos', { nome: 'Eletricista Industrial', descricao: 'Inspeção e reparos na rede de alta e baixa tensão de máquinas e galpões.', nivelRisco: 'Alto' });

    // 3. Colaboradores
    this.criar('colaboradores', { nome: 'Carlos Eduardo Silva', cpf: '12345678901', cargoId: 1, setorId: 1, dataAdmissao: '2024-01-10', status: 'Ativo' });
    this.criar('colaboradores', { nome: 'Ana Beatriz Souza', cpf: '23456789012', cargoId: 2, setorId: 2, dataAdmissao: '2023-05-15', status: 'Ativo' });
    this.criar('colaboradores', { nome: 'Roberto Alves Santos', cpf: '34567890123', cargoId: 3, setorId: 3, dataAdmissao: '2022-10-01', status: 'Ativo' });
    this.criar('colaboradores', { nome: 'Maria Eduarda Lima', cpf: '45678901234', cargoId: 4, setorId: 4, dataAdmissao: '2025-02-20', status: 'Ativo' });
    this.criar('colaboradores', { nome: 'José Alencar Pereira', cpf: '56789012345', cargoId: 1, setorId: 1, dataAdmissao: '2026-03-01', status: 'Inativo' });

    // 4. EPIs
    this.criar('epis', { nome: 'Bota de Segurança de Couro', descricao: 'Bota com biqueira de aço para proteção de impacto e perfuração.', certificadoAprovacao: '45231', validadeCA: '2028-12-31', quantidadeEstoque: 45 });
    this.criar('epis', { nome: 'Óculos de Proteção Incolor', descricao: 'Óculos de policarbonato com proteção lateral contra respingos e poeira.', certificadoAprovacao: '11254', validadeCA: '2024-05-10', quantidadeEstoque: 20 });
    this.criar('epis', { nome: 'Protetor Auricular tipo Plug', descricao: 'Atenuação de ruídos de até 15dB em silicone antialérgico.', certificadoAprovacao: '32541', validadeCA: '2027-06-30', quantidadeEstoque: 97 });
    this.criar('epis', { nome: 'Capacete de Segurança com Jugular', descricao: 'Proteção contra impactos na cabeça para eletricistas e construtores.', certificadoAprovacao: '29854', validadeCA: '2029-01-15', quantidadeEstoque: 35 });

    // 5. Entregas de EPI (reduz o estoque conforme entrega)
    this.criar('entregasEpi', { colaboradorId: 1, epiId: 1, dataEntrega: '2026-01-15', quantidade: 1, validadeUsoDias: 180, status: 'Entregue' });
    this.tabelas.epis[0].quantidadeEstoque -= 1; // bota
    
    this.criar('entregasEpi', { colaboradorId: 2, epiId: 2, dataEntrega: '2025-11-10', quantidade: 1, validadeUsoDias: 90, status: 'Expirado' });
    this.tabelas.epis[1].quantidadeEstoque -= 1; // óculos
    
    this.criar('entregasEpi', { colaboradorId: 4, epiId: 4, dataEntrega: '2026-05-01', quantidade: 1, validadeUsoDias: 365, status: 'Entregue' });
    this.tabelas.epis[3].quantidadeEstoque -= 1; // capacete
    
    this.criar('entregasEpi', { colaboradorId: 1, epiId: 3, dataEntrega: '2026-03-10', quantidade: 3, validadeUsoDias: 60, status: 'Entregue' });
    this.tabelas.epis[2].quantidadeEstoque -= 3; // 3 protetores auriculares

    // 6. Registro de Acidentes
    this.criar('acidentes', { colaboradorId: 1, setorId: 1, dataOcorrencia: '2026-03-10', descricao: 'Escorregão e corte leve no dedo indicador esquerdo ao manusear chapa metálica sem uso correto de luva de segurança no torno.', gravidade: 'Leve', providenciasTomadas: 'Aplicação de curativo simples no ambulatório interno. Realizada DDS (Diálogo Diário de Segurança) focado em luvas no setor de Produção.' });
    this.criar('acidentes', { colaboradorId: 4, setorId: 4, dataOcorrencia: '2026-05-22', descricao: 'Pequena descarga elétrica residual ao inspecionar painel desligado.', gravidade: 'Moderada', providenciasTomadas: 'Colaborador encaminhado ao hospital para exames de eletrocardiograma por precaução (liberada no mesmo dia). Revisão do protocolo de bloqueio de energias LOTO.' });

    // 7. Exames Médicos
    this.criar('examesMedicos', { colaboradorId: 1, tipoExame: 'Periódico', dataRealizacao: '2026-02-15', resultado: 'Apto', observacoes: 'Pressão arterial normal, boa acuidade visual. Apto para trabalho em proximidade de máquinas rotativas.' });
    this.criar('examesMedicos', { colaboradorId: 2, tipoExame: 'Periódico', dataRealizacao: '2026-04-10', resultado: 'Apto', observacoes: 'Audiometria sem perdas significativas. Regular.' });
    this.criar('examesMedicos', { colaboradorId: 3, tipoExame: 'Admissional', dataRealizacao: '2022-09-28', resultado: 'Apto', observacoes: 'Exame clínico geral sem observações clínicas.' });
    this.criar('examesMedicos', { colaboradorId: 4, tipoExame: 'Admissional', dataRealizacao: '2025-02-18', resultado: 'Apto', observacoes: 'Apto para atividades elétricas e altura.' });

    // 8. Treinamentos
    this.criar('treinamentos', { nome: 'NR 12 - Segurança no Trabalho em Máquinas e Equipamentos', descricao: 'Princípios fundamentais e medidas de proteção para garantir a saúde e a integridade física dos trabalhadores no uso de máquinas.', cargaHoraria: 16, validadeMeses: 12 });
    this.criar('treinamentos', { nome: 'NR 35 - Segurança no Trabalho em Altura', descricao: 'Requisitos mínimos e medidas de proteção para o trabalho em altura, envolvendo o planejamento, a organização e a execução.', cargaHoraria: 8, validadeMeses: 24 });
    this.criar('treinamentos', { nome: 'NR 10 - Segurança em Instalações e Serviços em Eletricidade', descricao: 'Diretrizes básicas para a implementação de medidas de controle e sistemas preventivos em eletricidade.', cargaHoraria: 40, validadeMeses: 24 });

    // 9. Participações em Treinamento
    this.criar('participacoesTreinamentos', { colaboradorId: 1, treinamentoId: 1, dataRealizacao: '2025-08-10', status: 'Aprovado' }); // NR12 vencendo em breve!
    this.criar('participacoesTreinamentos', { colaboradorId: 4, treinamentoId: 3, dataRealizacao: '2025-03-01', status: 'Aprovado' }); // NR10 regular
    this.criar('participacoesTreinamentos', { colaboradorId: 2, treinamentoId: 1, dataRealizacao: '2026-06-01', status: 'Pendente' }); // Agendado
    this.criar('participacoesTreinamentos', { colaboradorId: 1, treinamentoId: 2, dataRealizacao: '2026-06-12', status: 'Aprovado' }); // NR35 regular

    // 10. Inspeções de Segurança
    const itensInspecao1 = [
      { nome: 'Uso de EPI obrigatório por todos', aprovado: true },
      { nome: 'Extintores de incêndio com carga e acesso livre', aprovado: true },
      { nome: 'Organização e limpeza das saídas de emergência', aprovado: false },
      { nome: 'Aterramento de tomadas e máquinas', aprovado: true }
    ];
    this.criar('inspecoes', { setorId: 1, dataInspecao: '2026-05-10', itensAvaliados: itensInspecao1, status: 'Reprovado com Pendências', observacoes: 'Paletes vazios bloqueando o corredor da saída de emergência norte. Notificado encarregado da Produção para retirar em até 4 horas.' });

    const itensInspecao2 = [
      { nome: 'Disposição ergonômica de mesas e cadeiras', aprovado: true },
      { nome: 'Níveis adequados de iluminação', aprovado: true },
      { nome: 'Kit de primeiros socorros abastecido', aprovado: true }
    ];
    this.criar('inspecoes', { setorId: 3, dataInspecao: '2026-05-15', itensAvaliados: itensInspecao2, status: 'Aprovado', observacoes: 'Ambiente de escritório em plena conformidade com a NR 17 (Ergonomia).' });
  }
}

module.exports = Database;
