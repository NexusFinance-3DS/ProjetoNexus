const { test } = require('node:test');
const assert = require('node:assert/strict');
// Configuração fictícia: estes testes não abrem conexões nem enviam emails.
process.env.JWT_SECRET = 'segredo-exclusivo-dos-testes-locais';
process.env.EMAIL_USER = 'teste@example.invalid';
process.env.EMAIL_PASSWORD = 'teste';
const { converterValorMonetario, dataTransacaoValida, identificadorPositivo } = require('../dist/servicos/transacoes');
const { dataMensal } = require('../dist/servicos/recorrencias');
const { periodosMensais, diferencaMonetaria } = require('../dist/servicos/financeiro');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');

test('moeda brasileira, decimal JSON e limites do banco', () => {
  for (const [entrada, esperado] of [['R$ 1.234,56', 1234.56], ['1.234', 1234], ['12.34', 12.34], [0.29, 0.29], ['0,01', 0.01], ['9999999999.99', 9999999999.99]]) {
    assert.equal(converterValorMonetario(entrada), esperado);
  }
  for (const entrada of ['', null, true, -1, Infinity, 1.234, '1,234', '10000000000', '1e3', 'abc']) {
    assert.ok(Number.isNaN(converterValorMonetario(entrada)), String(entrada));
  }
  assert.equal(diferencaMonetaria(0.3, 0.2), 0.1);
});

test('datas impossíveis, bissextos e recuperação do dia 31', () => {
  assert.equal(dataTransacaoValida('2024-02-29'), true);
  assert.equal(dataTransacaoValida('2025-02-29'), false);
  assert.equal(dataTransacaoValida('2026-04-31'), false);
  assert.equal(dataMensal('2024-01-31', 1), '2024-02-29');
  assert.equal(dataMensal('2024-01-31', 2), '2024-03-31');
  assert.equal(dataMensal('2025-12-31', 2), '2026-02-28');
  const meses = periodosMensais('2026-01-10');
  assert.equal(meses.length, 12);
  assert.equal(meses[0], '2025-02');
  assert.equal(meses[11], '2026-01');
  assert.equal(identificadorPositivo('1 OR 1=1'), null);
  assert.equal(identificadorPositivo(0), null);
  assert.equal(identificadorPositivo('42'), 42);
});

test('nascimento: mesma validação em fusos positivos e negativos', async () => {
  const fonte = readFileSync(resolve(__dirname, '../../NexusFinance/src/servicos/validacoes.js'), 'utf8');
  const { validarDataNascimento } = await import('data:text/javascript;base64,' + Buffer.from(fonte).toString('base64'));
  const anterior = process.env.TZ;
  try {
    for (const fuso of ['Asia/Tokyo', 'America/Sao_Paulo', 'UTC']) {
      process.env.TZ = fuso;
      assert.equal(validarDataNascimento('29/02/2000'), true, fuso);
      assert.equal(validarDataNascimento('29/02/2001'), false, fuso);
      const d = new Date();
      const hoje = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      assert.equal(validarDataNascimento(hoje), false, fuso);
    }
  } finally {
    if (anterior === undefined) delete process.env.TZ; else process.env.TZ = anterior;
  }
});

const { progressoPeloSaldo, economiaDiaria } = require('../dist/servicos/financeiro');
test('metas seguem o saldo, limitam o progresso e reabrem após despesas', () => {
  assert.deepEqual(progressoPeloSaldo(1000, 650), { atual: 650, status: 'em_andamento' });
  assert.deepEqual(progressoPeloSaldo(1000, 1200), { atual: 1000, status: 'concluida' });
  assert.deepEqual(progressoPeloSaldo(1000, 700, 'concluida'), { atual: 700, status: 'em_andamento' });
  assert.equal(progressoPeloSaldo(1000, -100).atual, 0);
  assert.equal(progressoPeloSaldo(1000, 1200, 'cancelada').status, 'cancelada');
  assert.equal(progressoPeloSaldo(0.3, 0.29).atual, 0.29);
});
test('economia diária usa dias decorridos, centavos e preserva resultado negativo', () => {
  assert.deepEqual(economiaDiaria(100, '2026-12-08'), { valor: 12.5, dias: 8 });
  assert.equal(economiaDiaria(-100, '2026-12-08').valor, -12.5);
  assert.equal(economiaDiaria(10, '2026-12-03').valor, 3.33);
  assert.equal(economiaDiaria(0, '2026-12-01').valor, 0);
});
