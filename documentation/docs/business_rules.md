# Regras de Negócio

Documentação de todas as regras de negócio implementadas no sistema SafeWork.

---

## RN-01 — Validação de Estoque na Entrega de EPI

**Entidades**: `Epi`, `EntregaEpi`  
**Onde**: `ApiController.js` → método `handle()`, bloco `POST` de `entregasEpi`

**Descrição**: Antes de criar uma entrega de EPI, o sistema verifica:
1. Se o `epiId` informado corresponde a um EPI cadastrado
2. Se a `quantidade` solicitada é menor ou igual ao `quantidadeEstoque` disponível

**Comportamento**:

```
Se EPI não encontrado → HTTP 400: "EPI selecionado não existe."
Se quantidade > estoque → HTTP 400: "Estoque insuficiente para este EPI. Disponível: X"
Se válido → EntregaEpi criada + Epi.atualizarEstoque(-quantidade)
```

---

## RN-02 — Decremento Automático de Estoque

**Entidades**: `Epi`, `EntregaEpi`  
**Onde**: `ApiController.js` + `Database.js._inicializarDados()`

**Descrição**: Ao confirmar uma entrega de EPI, o `quantidadeEstoque` do EPI é decrementado automaticamente pelo valor de `quantidade`.

```javascript
epi.atualizarEstoque(-Number(dados.quantidade));
// Equivalente a: epi.quantidadeEstoque -= dados.quantidade
```

!!! note "Proteção contra negativo"
    O método `atualizarEstoque()` nunca permite que o estoque fique negativo.
    Retorna `false` se o resultado seria `< 0`.

---

## RN-03 — Reposição de Estoque na Devolução

**Entidades**: `Epi`, `EntregaEpi`  
**Onde**: `ApiController.js` → bloco `PUT` de `entregasEpi`

**Descrição**: Ao atualizar uma EntregaEpi que **ainda não estava como 'Devolvido'** e o novo dado inclui `dataDevolucao` ou `status='Devolvido'`, o sistema:

1. Busca a entrega original pelo ID
2. Verifica se o status atual NÃO é `'Devolvido'`
3. Busca o EPI correspondente
4. Repõe `entrega.quantidade` no estoque do EPI

```
EntregaEpi (status: 'Entregue', qtd: 2) → PUT {dataDevolucao: '2026-07-20'}
Resultado: EntregaEpi.status = 'Devolvido' + Epi.estoque += 2
```

---

## RN-04 — Reposição de Estoque ao Deletar Entrega

**Entidades**: `Epi`, `EntregaEpi`  
**Onde**: `Database.js` → método `deletar()`

**Descrição**: Ao deletar uma EntregaEpi com `status='Entregue'`, o sistema devolve automaticamente a quantidade ao estoque do EPI.

```
DELETE /api/entregas-epi/1
  (onde entrega #1 tem status='Entregue', qtd=2, epiId=3)
Resultado: Epi #3 recebe +2 no estoque antes de ser removida
```

!!! warning "Apenas status 'Entregue'"
    Entregas com `status='Devolvido'` ou `status='Expirado'` não causam reposição ao serem deletadas, pois o EPI já não está em posse do colaborador.

---

## RN-05 — Cálculo Automático de Status Expirado

**Entidade**: `EntregaEpi`  
**Onde**: `EntregaEpi.estaExpirada()` + `Database.gerarRelatorioEstatistico()`

**Descrição**: O status `'Expirado'` é calculado dinamicamente comparando:

```
dataLimite = dataEntrega + (validadeUsoDias × 24h)
Se dataLimite < dataAtual → status = 'Expirado'
```

**Quando é avaliado**:
- No relatório de estatísticas do dashboard (para contagem de expiradas)
- Pode ser consultado individualmente via `entrega.estaExpirada()`

!!! note "Não é persistido"
    O status expirado é calculado em tempo real, não é gravado permanentemente no objeto até ser chamado.

---

## RN-06 — Alerta de CA Vencido

**Entidade**: `Epi`  
**Onde**: `Epi.estaVencido()` + `Database.gerarRelatorioEstatistico()`

**Descrição**: O método `estaVencido()` verifica se a `validadeCA` do EPI é anterior à data de referência:

```javascript
// Se validadeCA < dataReferencia → retorna true (CA vencido)
const dataValidade = new Date(this.validadeCA);
return dataValidade < dataRef;
```

O dashboard exibe o total de EPIs com CA vencido como alerta de conformidade.

---

## RN-07 — Validação de Status do Colaborador

**Entidade**: `Colaborador`  
**Onde**: `Colaborador.atualizarStatus()`

**Descrição**: O campo `status` só aceita dois valores. Qualquer outro valor é ignorado:

```javascript
atualizarStatus(novoStatus) {
  if (novoStatus === 'Ativo' || novoStatus === 'Inativo') {
    this.status = novoStatus;
    return true;  // Sucesso
  }
  return false;  // Valor inválido ignorado
}
```

---

## RN-08 — Status Automático de Inspeção

**Entidade**: `Inspecao`  
**Onde**: `Inspecao.definirStatusFinal()`

**Descrição**: O `status` de uma inspeção é calculado automaticamente com base nos `itensAvaliados`:

```
Se QUALQUER item tiver aprovado = false → status = 'Reprovado com Pendências'
Se TODOS os itens tiverem aprovado = true → status = 'Aprovado'
```

**Chamado automaticamente em**:
- `adicionarItemAvaliado()` — ao adicionar um item via método
- `Database.atualizar()` — ao atualizar `itensAvaliados` via API PUT

---

## RN-09 — Cálculo de Reciclagem de Treinamentos

**Entidades**: `Treinamento`, `ParticipacaoTreinamento`  
**Onde**: `Database.gerarRelatorioTreinamentosPendentes()`

**Descrição**: Para cada colaborador ativo × cada treinamento cadastrado, o sistema verifica:

```
1. Colaborador nunca participou → statusNecessidade = 'Pendente'
2. Participação com status 'Reprovado' → statusNecessidade = 'Reprovado (Refazer)'
3. Participação com status 'Pendente' → statusNecessidade = 'Agendado/Pendente'
4. Participação com status 'Aprovado':
   proximaReciclagem = dataRealizacao + validadeMeses
   Se proximaReciclagem < hoje → statusNecessidade = 'Expirado (Reciclagem Necessária)'
   Se proximaReciclagem >= hoje → statusNecessidade = 'Regular' (não aparece no relatório)
```

!!! tip "Apenas pendentes são retornados"
    O relatório retorna somente os casos onde `statusNecessidade !== 'Regular'`.

---

## RN-10 — Nível de Risco e EPIs/Exames

**Entidade**: `Cargo`  
**Onde**: Campo `nivelRisco` (`'Baixo'` | `'Médio'` | `'Alto'`)

**Descrição**: O nível de risco do cargo orienta:
- Quais EPIs são obrigatórios para o colaborador (decisão do gestor via dashboard)
- Periodicidade recomendada de exames médicos:
  - `'Baixo'` → Exame periódico a cada 2 anos
  - `'Médio'` → Exame periódico anual
  - `'Alto'` → Exame periódico semestral

!!! note "Controle manual"
    Esta regra não é automatizada pelo sistema. O gestor de SST usa o campo `nivelRisco` como referência para tomar as decisões de compliance manualmente através do dashboard.
