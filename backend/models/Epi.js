class Epi {
  constructor(id, nome, descricao, certificadoAprovacao, validadeCA, quantidadeEstoque = 0) {
    this.id = id;
    this.nome = nome;
    this.descricao = descricao;
    this.certificadoAprovacao = certificadoAprovacao; // CA
    this.validadeCA = validadeCA; // YYYY-MM-DD
    this.quantidadeEstoque = Number(quantidadeEstoque);
  }

  atualizarEstoque(quantidade) {
    const novoEstoque = this.quantidadeEstoque + Number(quantidade);
    if (novoEstoque >= 0) {
      this.quantidadeEstoque = novoEstoque;
      return true;
    }
    return false;
  }

  estaVencido(dataReferencia = new Date()) {
    const dataRef = typeof dataReferencia === 'string' ? new Date(dataReferencia) : dataReferencia;
    const dataValidade = new Date(this.validadeCA);
    return dataValidade < dataRef;
  }
}

module.exports = Epi;
