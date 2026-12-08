const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { bancoDados } = require('../dist/bancoDados/bancoDados');
const { aplicativo } = require('../dist/aplicativo');
const { criarToken } = require('../dist/middlewares/autenticacao');
const { gerarRecorrencias } = require('../dist/servicos/recorrencias');

test('API e MySQL: parcelas, metas, filtros de valor, resumo e recorrências', async () => {
  // Usuário descartável, sem senha utilizável. Nenhuma conta existente é alterada.
  let usuarioId;
  const servidor = aplicativo.listen(0, '127.0.0.1');
  await new Promise(resolve => servidor.once('listening', resolve));
  const base = `http://127.0.0.1:${servidor.address().port}`;
  try {
    const [usuario] = await bancoDados.execute('INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)', ['Teste automatizado Nexus', `teste-${randomUUID()}@example.invalid`, 'sem-login']);
    usuarioId = usuario.insertId;
    const token = criarToken(usuarioId);
    const req = async (caminho, method = 'GET', dados, status = 200) => {
      const resposta = await fetch(base + caminho, { method, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: dados === undefined ? undefined : JSON.stringify(dados) });
      const json = await resposta.json();
      assert.equal(resposta.status, status, `${method} ${caminho}: ${JSON.stringify(json)}`);
      return json;
    };
    const [[relogio]] = await bancoDados.query("SELECT DATE_FORMAT(CURDATE(), '%Y-%m-%d') AS hoje");
    const hoje = relogio.hoje;
    const receita = { tipo: 'Receita', descricao: 'Receita teste', categoria: 'Teste integração', valor: '100,00', data: hoje };
    const meta = await req('/metas', 'POST', { nome: 'Meta teste', objetivo: '100,00' }, 201);
    const entrada = await req('/financeiro/transacoes', 'POST', { ...receita, metaId: meta.id }, 201);
    let metas = (await req('/metas')).metas;
    assert.equal(metas[0].atual, 100);
    assert.equal(metas[0].status, 'concluida');
    await req(`/financeiro/transacoes/${entrada.id}/confirmar`, 'PATCH', undefined, 409);
    assert.equal((await req('/metas')).metas[0].atual, 100);
    await req(`/financeiro/transacoes/${entrada.id}`, 'DELETE');
    metas = (await req('/metas')).metas;
    assert.equal(metas[0].atual, 0);
    assert.equal(metas[0].status, 'em_andamento');

    // Qualquer lançamento confirmado altera todas as metas, sem aporte manual.
    const segunda = await req('/metas', 'POST', { nome: 'Segundo objetivo', objetivo: 400, atual: 9999 }, 201);
    const salario = await req('/financeiro/transacoes', 'POST', { ...receita, valor: 250 }, 201);
    const localizar = async id => (await req('/metas')).metas.find(m => m.id === String(id));
    assert.equal((await localizar(meta.id)).atual, 100);
    assert.equal((await localizar(segunda.id)).atual, 250);
    const gasto = await req('/financeiro/transacoes', 'POST', { tipo: 'Despesa', descricao: 'Mercado teste', categoria: 'Alimentação teste', valor: 175, data: hoje, status: 'Confirmada' }, 201);
    assert.equal((await localizar(meta.id)).atual, 75);
    assert.equal((await localizar(meta.id)).status, 'em_andamento');
    assert.equal((await localizar(segunda.id)).atual, 75);
    await req(`/metas/${segunda.id}`, 'PUT', { nome: 'Objetivo atualizado', objetivo: 50, atual: 0 });
    assert.equal((await localizar(segunda.id)).atual, 50);
    assert.equal((await localizar(segunda.id)).status, 'concluida');
    await req(`/metas/${segunda.id}`, 'DELETE');
    assert.equal((await req('/financeiro/resumo')).saldoTotal, 75);
    await req(`/financeiro/transacoes/${gasto.id}`, 'DELETE');
    await req(`/financeiro/transacoes/${salario.id}`, 'DELETE');

    await req('/financeiro/transacoes', 'POST', { ...receita, parcelas: 3, data: '2024-01-31' }, 201);
    let transacoes = (await req('/financeiro/transacoes')).transacoes.sort((a,b) => a.parcelaAtual-b.parcelaAtual);
    assert.deepEqual(transacoes.map(t => t.valor), [33.34, 33.33, 33.33]);
    assert.deepEqual(transacoes.map(t => t.data), ['2024-01-31', '2024-02-29', '2024-03-31']);
    assert.deepEqual(transacoes.map(t => t.status), ['Confirmada', 'Pendente', 'Pendente']);
    assert.equal(transacoes.reduce((s,t) => s+Math.round(t.valor*100),0), 10000);
    await req('/financeiro/transacoes', 'POST', { ...receita, parcelas: 2, data: '9999-12-31' }, 400);
    await req('/financeiro/transacoes', 'POST', { ...receita, parcelas: 2, valor: '0,01' }, 400);
    await req('/financeiro/transacoes', 'POST', { ...receita, parcelas: 2, recorrente: true }, 400);
    await req('/financeiro/transacoes', 'POST', { ...receita, valor: '10000000000' }, 400);
    for (const valor of [null, true, 'abc', 1.234, '10000000000']) {
      await req('/configuracoes', 'PUT', { limiteGastoTotal: valor }, 400);
    }
    assert.equal((await req('/configuracoes', 'PUT', { limiteGastoTotal: '1.234,56' })).limiteGastoTotal, 1234.56);
    const resumo = await req('/financeiro/resumo');
    assert.equal(resumo.saldoTotal, 33.34);
    assert.equal(resumo.historico.length, 12);

    // O progresso inclui também o saldo de receitas não vinculadas à meta.
    const vinculada = await req('/financeiro/transacoes', 'POST', { ...receita, metaId: meta.id }, 201);
    const item = (await req('/financeiro/transacoes')).transacoes.find(t => t.id === String(vinculada.id));
    const edicao = { descricao: 'Receita editada', valor: '50,00', data: hoje, categoriaId: item.categoriaId, tipoContaId: item.tipoContaId, status: 'Confirmada', metaId: meta.id, recorrente: false };
    await req(`/financeiro/transacoes/${vinculada.id}`, 'PUT', edicao);
    assert.equal((await req('/metas')).metas[0].atual, 83.34);
    assert.equal((await req('/metas')).metas[0].status, 'em_andamento');
    await req(`/financeiro/transacoes/${vinculada.id}`, 'PUT', { ...edicao, metaId: '', status: 'Pendente' });
    assert.equal((await req('/metas')).metas[0].atual, 33.34);
    await req(`/financeiro/transacoes/${vinculada.id}`, 'DELETE');

    const [[inicio]] = await bancoDados.query("SELECT DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 2 MONTH), '%Y-%m-01') AS data");
    const recorrente = await req('/financeiro/transacoes', 'POST', { ...receita, data: inicio.data, recorrente: true }, 201);
    await gerarRecorrencias(usuarioId);
    const antes = (await req('/financeiro/transacoes')).transacoes.length;
    await Promise.all([gerarRecorrencias(usuarioId), gerarRecorrencias(usuarioId)]);
    assert.equal((await req('/financeiro/transacoes')).transacoes.length, antes);
    assert.equal(antes, 6);
    const origem = (await req('/financeiro/transacoes')).transacoes.find(t => t.id === String(recorrente.id));
    const editarRecorrencia = { ...edicao, metaId: '', data: inicio.data, categoriaId: origem.categoriaId, tipoContaId: origem.tipoContaId, valor: 100 };
    await req(`/financeiro/transacoes/${recorrente.id}`, 'PUT', { ...editarRecorrencia, recorrente: false });
    await req(`/financeiro/transacoes/${recorrente.id}`, 'PUT', { ...editarRecorrencia, recorrente: true });
    assert.equal((await req('/financeiro/transacoes')).transacoes.length, antes, 'Reativar não deve duplicar parcelas mensais já geradas');

    const [[datas]] = await bancoDados.query("SELECT DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH), '%Y-%m-01') AS anterior, DATE_FORMAT(LAST_DAY(CURDATE()), '%Y-%m-%d') AS fim");
    const despesa = { ...receita, tipo: 'Despesa', descricao: 'Despesa teste', valor: 50, data: datas.anterior };
    await req('/financeiro/transacoes', 'POST', despesa, 201);
    await req('/financeiro/transacoes', 'POST', { ...despesa, valor: 100, data: hoje }, 201);
    if (datas.fim > hoje) await req('/financeiro/transacoes', 'POST', { ...despesa, valor: 900, data: datas.fim }, 201);
    const comparacao = (await req('/financeiro/resumo')).variacaoDespesas;
    assert.deepEqual(comparacao, { atual: 100, anterior: 50, diferenca: 50, percentual: 100 });
  } finally {
    try {
      if (usuarioId) {
        await bancoDados.execute('DELETE FROM transacoes WHERE id_usuario = ?', [usuarioId]);
        await bancoDados.execute('DELETE FROM usuarios WHERE id_usuario = ?', [usuarioId]);
      }
    } finally {
      await new Promise(resolve => servidor.close(resolve));
      await bancoDados.end();
    }
  }
});
