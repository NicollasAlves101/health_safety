class Colaborador {
  constructor(id, nome, cpf, cargoId, setorId, dataAdmissao, status = 'Ativo') {
    this.id = id;
    this.nome = nome;
    this.cpf = cpf;
    this.cargoId = cargoId;
    this.setorId = setorId;
    this.dataAdmissao = dataAdmissao; // YYYY-MM-DD
    this.status = status; // 'Ativo' ou 'Inativo'
  }

  atualizarStatus(novoStatus) {
    if (novoStatus === 'Ativo' || novoStatus === 'Inativo') {
      this.status = novoStatus;
      return true;
    }
    return false;
  }

  toJSON() {
    return {
      id: this.id,
      nome: this.nome,
      cpf: this.cpf ? this.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4") : '',
      cargoId: this.cargoId,
      setorId: this.setorId,
      dataAdmissao: this.dataAdmissao,
      status: this.status
    };
  }
}

module.exports = Colaborador;
