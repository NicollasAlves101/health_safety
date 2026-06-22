const ExcelJS = require('exceljs');
const path = require('path');

async function createDataDictionary() {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Health & Safety System';
  workbook.created = new Date();

  const tables = {
    'Colaboradores': [
      ['Campo', 'Tipo', 'Descrição', 'Obrigatório', 'Chave'],
      ['id', 'Inteiro', 'Identificador único do colaborador', 'Sim', 'PK'],
      ['nome', 'Texto', 'Nome completo do colaborador', 'Sim', ''],
      ['cpf', 'Texto', 'CPF do colaborador (11 dígitos)', 'Sim', 'UK'],
      ['cargoId', 'Inteiro', 'ID do Cargo', 'Sim', 'FK'],
      ['setorId', 'Inteiro', 'ID do Setor', 'Sim', 'FK'],
      ['dataAdmissao', 'Data', 'Data de admissão (YYYY-MM-DD)', 'Sim', ''],
      ['status', 'Texto', 'Status atual (Ativo, Inativo)', 'Sim', '']
    ],
    'Setores': [
      ['Campo', 'Tipo', 'Descrição', 'Obrigatório', 'Chave'],
      ['id', 'Inteiro', 'Identificador único do setor', 'Sim', 'PK'],
      ['nome', 'Texto', 'Nome do setor', 'Sim', ''],
      ['responsavel', 'Texto', 'Nome do responsável pelo setor', 'Sim', ''],
      ['localizacao', 'Texto', 'Localização física do setor', 'Sim', '']
    ],
    'Cargos': [
      ['Campo', 'Tipo', 'Descrição', 'Obrigatório', 'Chave'],
      ['id', 'Inteiro', 'Identificador único do cargo', 'Sim', 'PK'],
      ['nome', 'Texto', 'Nome do cargo', 'Sim', ''],
      ['descricao', 'Texto', 'Descrição das atividades do cargo', 'Sim', ''],
      ['nivelRisco', 'Texto', 'Nível de risco (Baixo, Médio, Alto)', 'Sim', '']
    ],
    'EPIs': [
      ['Campo', 'Tipo', 'Descrição', 'Obrigatório', 'Chave'],
      ['id', 'Inteiro', 'Identificador único do EPI', 'Sim', 'PK'],
      ['nome', 'Texto', 'Nome do Equipamento de Proteção Individual', 'Sim', ''],
      ['descricao', 'Texto', 'Descrição detalhada', 'Sim', ''],
      ['certificadoAprovacao', 'Texto', 'Número do CA (Certificado de Aprovação)', 'Sim', 'UK'],
      ['validadeCA', 'Data', 'Data de validade do CA', 'Sim', ''],
      ['quantidadeEstoque', 'Inteiro', 'Quantidade atual em estoque', 'Sim', '']
    ],
    'EntregasEPI': [
      ['Campo', 'Tipo', 'Descrição', 'Obrigatório', 'Chave'],
      ['id', 'Inteiro', 'Identificador único da entrega', 'Sim', 'PK'],
      ['colaboradorId', 'Inteiro', 'ID do Colaborador', 'Sim', 'FK'],
      ['epiId', 'Inteiro', 'ID do EPI entregue', 'Sim', 'FK'],
      ['dataEntrega', 'Data', 'Data em que o EPI foi entregue', 'Sim', ''],
      ['quantidade', 'Inteiro', 'Quantidade de itens entregues', 'Sim', ''],
      ['validadeUsoDias', 'Inteiro', 'Prazo de validade do item em uso (dias)', 'Sim', ''],
      ['dataDevolucao', 'Data', 'Data de devolução (se aplicável)', 'Não', ''],
      ['status', 'Texto', 'Status da entrega (Entregue, Devolvido, Expirado)', 'Sim', '']
    ],
    'Acidentes': [
      ['Campo', 'Tipo', 'Descrição', 'Obrigatório', 'Chave'],
      ['id', 'Inteiro', 'Identificador único do registro de acidente', 'Sim', 'PK'],
      ['colaboradorId', 'Inteiro', 'ID do Colaborador envolvido', 'Sim', 'FK'],
      ['setorId', 'Inteiro', 'ID do Setor onde ocorreu', 'Sim', 'FK'],
      ['dataOcorrencia', 'Data', 'Data da ocorrência', 'Sim', ''],
      ['descricao', 'Texto', 'Descrição detalhada do acidente', 'Sim', ''],
      ['gravidade', 'Texto', 'Nível de gravidade (Leve, Moderada, Grave)', 'Sim', ''],
      ['providenciasTomadas', 'Texto', 'Ações tomadas após o acidente', 'Não', '']
    ],
    'ExamesMedicos': [
      ['Campo', 'Tipo', 'Descrição', 'Obrigatório', 'Chave'],
      ['id', 'Inteiro', 'Identificador único do exame', 'Sim', 'PK'],
      ['colaboradorId', 'Inteiro', 'ID do Colaborador', 'Sim', 'FK'],
      ['tipoExame', 'Texto', 'Tipo (Admissional, Periódico, Demissional)', 'Sim', ''],
      ['dataRealizacao', 'Data', 'Data de realização do exame', 'Sim', ''],
      ['resultado', 'Texto', 'Resultado (Apto, Inapto)', 'Sim', ''],
      ['observacoes', 'Texto', 'Observações médicas', 'Não', '']
    ],
    'Treinamentos': [
      ['Campo', 'Tipo', 'Descrição', 'Obrigatório', 'Chave'],
      ['id', 'Inteiro', 'Identificador único do treinamento', 'Sim', 'PK'],
      ['nome', 'Texto', 'Nome do treinamento (ex: NR-10)', 'Sim', ''],
      ['descricao', 'Texto', 'Descrição do conteúdo programático', 'Sim', ''],
      ['cargaHoraria', 'Inteiro', 'Carga horária total', 'Sim', ''],
      ['validadeMeses', 'Inteiro', 'Validade do treinamento em meses', 'Sim', '']
    ],
    'ParticipacoesTreinamentos': [
      ['Campo', 'Tipo', 'Descrição', 'Obrigatório', 'Chave'],
      ['id', 'Inteiro', 'Identificador único da participação', 'Sim', 'PK'],
      ['colaboradorId', 'Inteiro', 'ID do Colaborador', 'Sim', 'FK'],
      ['treinamentoId', 'Inteiro', 'ID do Treinamento', 'Sim', 'FK'],
      ['dataRealizacao', 'Data', 'Data de realização ou agendamento', 'Sim', ''],
      ['status', 'Texto', 'Status (Aprovado, Reprovado, Pendente)', 'Sim', '']
    ],
    'Inspecoes': [
      ['Campo', 'Tipo', 'Descrição', 'Obrigatório', 'Chave'],
      ['id', 'Inteiro', 'Identificador único da inspeção', 'Sim', 'PK'],
      ['setorId', 'Inteiro', 'ID do Setor inspecionado', 'Sim', 'FK'],
      ['dataInspecao', 'Data', 'Data de realização', 'Sim', ''],
      ['itensAvaliados', 'JSON', 'Lista de itens avaliados e aprovação', 'Sim', ''],
      ['status', 'Texto', 'Status final (Aprovado, Reprovado com Pendências)', 'Sim', ''],
      ['observacoes', 'Texto', 'Observações sobre a inspeção', 'Não', '']
    ]
  };

  for (const [tableName, rows] of Object.entries(tables)) {
    const sheet = workbook.addWorksheet(tableName);
    sheet.addRows(rows);

    // Format header
    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    sheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4F81BD' }
    };
    
    // Auto-fit columns roughly
    sheet.columns.forEach(column => {
      column.width = 20;
    });
    sheet.getColumn(3).width = 40; // Descrição mais larga
  }

  const outputPath = path.join(__dirname, 'documentation', 'dicionario_dados.xlsx');
  await workbook.xlsx.writeFile(outputPath);
  console.log('Dicionário de dados gerado em:', outputPath);
}

createDataDictionary().catch(console.error);
