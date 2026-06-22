class EntregaEpi {
  constructor(id, colaboradorId, epiId, dataEntrega, quantidade = 1, validadeUsoDias = 180, dataDevolucao = null, status = 'Entregue') {
    this.id = id;
    this.colaboradorId = colaboradorId;
    this.epiId = epiId;
    this.dataEntrega = dataEntrega; // YYYY-MM-DD
    this.quantidade = Number(quantidade);
    this.validadeUsoDias = Number(validadeUsoDias);
    this.dataDevolucao = dataDevolucao; // YYYY-MM-DD ou null
    this.status = status; // 'Entregue', 'Devolvido', 'Expirado'
  }

  registrarDevolucao(dataDevolucao = new Date().toISOString().split('T')[0]) {
    this.dataDevolucao = dataDevolucao;
    this.status = 'Devolvido';
    return true;
  }

  estaExpirada(dataReferencia = new Date()) {
    if (this.status === 'Devolvido') return false;

    const dataRef = typeof dataReferencia === 'string' ? new Date(dataReferencia) : dataReferencia;
    const dataEnt = new Date(this.dataEntrega);
    const dataLimite = new Date(dataEnt.getTime() + this.validadeUsoDias * 24 * 60 * 60 * 1000);
    
    if (dataLimite < dataRef) {
      this.status = 'Expirado';
      return true;
    }
    return false;
  }
}

module.exports = EntregaEpi;
