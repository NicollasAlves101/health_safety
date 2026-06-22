class Cargo {
  constructor(id, nome, descricao, nivelRisco = 'Baixo') {
    this.id = id;
    this.nome = nome;
    this.descricao = descricao;
    this.nivelRisco = nivelRisco; // 'Baixo', 'Médio', 'Alto'
  }

  obterDescricaoCompleta() {
    return `${this.nome} (${this.nivelRisco}) - ${this.descricao}`;
  }
}

module.exports = Cargo;
