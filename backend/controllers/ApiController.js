const Database = require('../models/Database');
const db = new Database();

class ApiController {
  // Helper para enviar respostas JSON
  _sendJson(res, status, data) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data));
  }

  // Helper para ler o corpo da requisição
  _getBody(req) {
    return new Promise((resolve, reject) => {
      let body = '';
      req.on('data', chunk => {
        body += chunk.toString();
      });
      req.on('end', () => {
        try {
          resolve(body ? JSON.parse(body) : {});
        } catch (error) {
          reject(new Error('JSON inválido no corpo da requisição.'));
        }
      });
      req.on('error', err => {
        reject(err);
      });
    });
  }

  // Mapeia recurso da URL para a chave da tabela correspondente
  _mapResource(resource) {
    const mapping = {
      'colaboradores': 'colaboradores',
      'setores': 'setores',
      'cargos': 'cargos',
      'epis': 'epis',
      'entregas-epi': 'entregasEpi',
      'acidentes': 'acidentes',
      'exames': 'examesMedicos',
      'treinamentos': 'treinamentos',
      'participacoes': 'participacoesTreinamentos',
      'inspecoes': 'inspecoes'
    };
    return mapping[resource];
  }

  // Método principal que despacha a requisição
  async handle(req, res, pathname, parts) {
    // Rota de relatórios estatísticos
    if (parts[1] === 'relatorios') {
      if (req.method !== 'GET') {
        return this._sendJson(res, 405, { erro: 'Método não permitido para relatórios.' });
      }
      
      const tipo = parts[2];
      if (tipo === 'estatisticas') {
        const stats = db.gerarRelatorioEstatistico();
        return this._sendJson(res, 200, stats);
      } else if (tipo === 'acidentes') {
        const acidentes = db.gerarRelatorioAcidentesPorSetor();
        return this._sendJson(res, 200, acidentes);
      } else if (tipo === 'treinamentos') {
        const treinos = db.gerarRelatorioTreinamentosPendentes();
        return this._sendJson(res, 200, treinos);
      } else {
        return this._sendJson(res, 404, { erro: 'Relatório não encontrado.' });
      }
    }

    // Identifica a tabela com base no recurso
    const tabela = this._mapResource(parts[1]);
    if (!tabela) {
      return this._sendJson(res, 404, { erro: `Recurso '/api/${parts[1]}' não encontrado.` });
    }

    const id = parts[2] ? Number(parts[2]) : null;

    try {
      if (req.method === 'GET') {
        if (id !== null) {
          // Listar item por ID
          const item = db.ler(tabela, id);
          if (!item) {
            return this._sendJson(res, 404, { erro: 'Registro não encontrado.' });
          }
          return this._sendJson(res, 200, item.toJSON ? item.toJSON() : item);
        } else {
          // Listar todos os itens da tabela
          const itens = db.lerTodos(tabela);
          const formatados = itens.map(item => (item.toJSON ? item.toJSON() : item));
          return this._sendJson(res, 200, formatados);
        }
      }

      if (req.method === 'POST') {
        const dados = await this._getBody(req);
        
        // Regra específica para EPI: valida quantidade antes de cadastrar a entrega
        if (tabela === 'entregasEpi') {
          const epi = db.ler('epis', dados.epiId);
          if (!epi) {
            return this._sendJson(res, 400, { erro: 'EPI selecionado não existe.' });
          }
          if (epi.quantidadeEstoque < Number(dados.quantidade)) {
            return this._sendJson(res, 400, { erro: `Estoque insuficiente para este EPI. Disponível: ${epi.quantidadeEstoque}` });
          }
          // Subtrai do estoque
          epi.atualizarEstoque(-Number(dados.quantidade));
        }

        const novoItem = db.criar(tabela, dados);
        return this._sendJson(res, 201, novoItem.toJSON ? novoItem.toJSON() : novoItem);
      }

      if (req.method === 'PUT') {
        if (id === null) {
          return this._sendJson(res, 400, { erro: 'ID do registro é obrigatório para atualização.' });
        }

        const dados = await this._getBody(req);
        
        // Regra específica para EPI ao atualizar entrega para Devolvido
        if (tabela === 'entregasEpi') {
          const entregaAntiga = db.ler('entregasEpi', id);
          if (entregaAntiga && entregaAntiga.status !== 'Devolvido' && (dados.status === 'Devolvido' || dados.dataDevolucao)) {
            // Se mudou para devolvido agora, repõe estoque
            const epi = db.ler('epis', entregaAntiga.epiId);
            if (epi) {
              epi.atualizarEstoque(entregaAntiga.quantidade);
            }
          }
        }

        const sucesso = db.atualizar(tabela, id, dados);
        if (!sucesso) {
          return this._sendJson(res, 404, { erro: 'Registro não encontrado para atualização.' });
        }

        const itemAtualizado = db.ler(tabela, id);
        return this._sendJson(res, 200, itemAtualizado.toJSON ? itemAtualizado.toJSON() : itemAtualizado);
      }

      if (req.method === 'DELETE') {
        if (id === null) {
          return this._sendJson(res, 400, { erro: 'ID do registro é obrigatório para exclusão.' });
        }

        const sucesso = db.deletar(tabela, id);
        if (!sucesso) {
          return this._sendJson(res, 404, { erro: 'Registro não encontrado para exclusão.' });
        }
        return this._sendJson(res, 200, { sucesso: true });
      }

      // Se não cair em nenhuma das opções
      return this._sendJson(res, 405, { erro: 'Método não suportado.' });

    } catch (error) {
      console.error('Erro na API:', error);
      return this._sendJson(res, 500, { erro: error.message || 'Erro interno do servidor.' });
    }
  }
}

module.exports = ApiController;
