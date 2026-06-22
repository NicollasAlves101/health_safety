class ExameMedico {
  constructor(id, colaboradorId, tipoExame, dataRealizacao, resultado = 'Apto', observacoes = '') {
    this.id = id;
    this.colaboradorId = colaboradorId;
    this.tipoExame = tipoExame; // 'Admissional', 'Periódico', 'Demissional', 'Retorno ao Trabalho'
    this.dataRealizacao = dataRealizacao; // YYYY-MM-DD
    this.resultado = resultado; // 'Apto', 'Inapto'
    this.observacoes = observacoes;
  }

  atualizarResultado(resultado, observacoes = '') {
    if (resultado === 'Apto' || resultado === 'Inapto') {
      this.resultado = resultado;
      this.observacoes = observacoes;
      return true;
    }
    return false;
  }
}

module.exports = ExameMedico;
