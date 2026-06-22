class Acidente {
  constructor(id, colaboradorId, setorId, dataOcorrencia, descricao, gravidade = 'Leve', providenciasTomadas = '') {
    this.id = id;
    this.colaboradorId = colaboradorId;
    this.setorId = setorId;
    this.dataOcorrencia = dataOcorrencia; // YYYY-MM-DD
    this.descricao = descricao;
    this.gravidade = gravidade; // 'Leve', 'Moderada', 'Grave'
    this.providenciasTomadas = providenciasTomadas;
  }

  registrarProvidencias(texto) {
    if (texto && typeof texto === 'string') {
      this.providenciasTomadas = texto.trim();
      return true;
    }
    return false;
  }
}

module.exports = Acidente;
