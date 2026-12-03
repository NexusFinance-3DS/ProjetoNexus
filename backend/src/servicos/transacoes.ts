import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { bancoDados } from "../bancoDados/bancoDados";
import { ErroApi } from "../middlewares/erros";
import { normalizarData } from "../utilitarios/validacoes";
import { nomeAnexo, removerAnexo, armazenarAnexo, validarAnexo } from "./anexos";
// Serviço central de transações financeiras.
// Converte valores brasileiros, valida datas e IDs, cria categorias/contas quando necessário,
// divide parcelamentos, envia receitas a metas e registra anexos e notificações em uma transação única.
// Todas as alterações relacionadas são revertidas caso qualquer etapa falhe.
export function identificadorPositivo(valor: unknown): number | null {
  if (typeof valor !== 'string' && typeof valor !== 'number' || !/^\d+$/.test(String(valor))) return null;
  const id = Number(valor);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
export function converterValorMonetario(valor: unknown): number {
  if (typeof valor === 'number') {
    if (!Number.isFinite(valor) || valor < 0 || valor > 9999999999.99) return Number.NaN;
    // Rejeita casas decimais extras tanto no JSON quanto nos formulários.
    const escalado = valor * 100;
    return Math.abs(escalado - Math.round(escalado)) <= Number.EPSILON * Math.max(1, Math.abs(escalado)) * 2 ? Math.round(escalado) / 100 : Number.NaN;
  }
  if (typeof valor !== 'string') return Number.NaN;
  const limpo = valor.trim().replace(/\s/g, '').replace(/^R\$/, '');
  if (!limpo) return Number.NaN;
  if (limpo.includes(',')) {
    if (!/^(?:\d{1,3}(?:\.\d{3})*|\d+),\d{1,2}$/.test(limpo)) return Number.NaN;
    return converterValorMonetario(Number(limpo.replace(/\./g, '').replace(',', '.')));
  }
  if (/^\d{1,3}(?:\.\d{3})+$/.test(limpo)) {
    return converterValorMonetario(Number(limpo.replace(/\./g, '')));
  }
  return /^\d+(?:\.\d{1,2})?$/.test(limpo) ? converterValorMonetario(Number(limpo)) : Number.NaN;
}
export function dataTransacaoValida(data: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || Number(data.slice(0, 4)) < 1000) return false;
  const convertido = new Date(`${data}T00:00:00Z`);
  return !Number.isNaN(convertido.getTime()) && convertido.toISOString().slice(0, 10) === data;
}
function dataParcela(data: string, deslocamento: number): string {
  const [ano, mes, dia] = data.split('-').map(Number);
  const ultimoDia = new Date(Date.UTC(ano, mes + deslocamento, 0)).getUTCDate();
  return new Date(Date.UTC(ano, mes - 1 + deslocamento, Math.min(dia, ultimoDia))).toISOString().slice(0, 10);
}
export async function confirmarTransacao(idUsuario: number, idTransacao: unknown) {
  const id = identificadorPositivo(idTransacao);
  if (!id) throw new ErroApi(400, 'Transação inválida.');
  const conexao = await bancoDados.getConnection();
  try {
    await conexao.beginTransaction();
    const [[transacao]] = await conexao.query<RowDataPacket[]>(`SELECT st.nome AS status
       FROM transacoes t JOIN status_transacao st USING (id_status_transacao)
       WHERE t.id_transacao = ? AND t.id_usuario = ? FOR UPDATE`, [id, idUsuario]);
    if (!transacao) throw new ErroApi(404, 'Transação não encontrada.');

    const novoStatus = transacao.status === 'Confirmada' ? 'Pendente' : 'Confirmada';
    if (novoStatus === 'Pendente') {
      const [[vinculo]] = await conexao.query<RowDataPacket[]>(
        "SELECT id_meta FROM movimentacoes_metas WHERE id_transacao = ? AND tipo = 'deposito' LIMIT 1 FOR UPDATE", [id]);
      if (vinculo) throw new ErroApi(409, 'Remova o vínculo com a meta na edição do lançamento antes de desmarcar a confirmação.');
    }
    await conexao.execute(`UPDATE transacoes SET id_status_transacao =
      (SELECT id_status_transacao FROM status_transacao WHERE nome = ?)
      WHERE id_transacao = ? AND id_usuario = ?`, [novoStatus, id, idUsuario]);
    await conexao.commit();
    return novoStatus;
  } catch (falha) {
    await conexao.rollback();
    throw falha;
  } finally {
    conexao.release();
  }
}
export async function criarTransacao(idUsuario: number, corpo: Record<string, unknown>, arquivo?: Express.Multer.File) {
  const nomeTipo = corpo.tipo === 'Receita' || corpo.tipo === 'Despesa' ? corpo.tipo : '';
  const descricao = typeof corpo.descricao === 'string' ? corpo.descricao.trim() : '';
  const nomeCategoria = typeof corpo.categoria === 'string' ? corpo.categoria.trim() : '';
  const idCategoria = corpo.categoriaId === undefined ? null : identificadorPositivo(corpo.categoriaId);
  const idTipoConta = corpo.tipoContaId === undefined ? null : identificadorPositivo(corpo.tipoContaId);
  const metaId = corpo.metaId === undefined || corpo.metaId === null || corpo.metaId === '' ? null : identificadorPositivo(corpo.metaId);
  const valor = converterValorMonetario(corpo.valor);
  const quantidadeParcelas = corpo.parcelas === undefined ? 1 : Number(corpo.parcelas);
  const data = normalizarData(corpo.data);
  const observacoes = typeof corpo.observacao === 'string' ? corpo.observacao.trim() : null;
  if (!nomeTipo) throw new ErroApi(400, 'Tipo de transação inválido.');
  if (descricao.length < 2 || descricao.length > 255) throw new ErroApi(400, 'A descrição deve ter entre 2 e 255 caracteres.');
  if (corpo.categoriaId !== undefined && !idCategoria || !idCategoria && (nomeCategoria.length < 2 || nomeCategoria.length > 100)) throw new ErroApi(400, 'Selecione uma categoria válida.');
  if (corpo.tipoContaId !== undefined && !idTipoConta) throw new ErroApi(400, 'Selecione um tipo de conta válido.');
  if (corpo.metaId !== undefined && corpo.metaId !== null && corpo.metaId !== '' && !metaId) throw new ErroApi(400, 'Selecione uma meta válida.');
  if (metaId && nomeTipo !== 'Receita') throw new ErroApi(400, 'Somente receitas podem ser enviadas para uma meta.');
  if (!Number.isFinite(valor) || valor <= 0 || valor > 9999999999.99) throw new ErroApi(400, 'Informe um valor válido.');
  if (!Number.isInteger(quantidadeParcelas) || quantidadeParcelas < 1 || quantidadeParcelas > 60) throw new ErroApi(400, 'O parcelamento deve ter entre 1 e 60 parcelas.');
  if (quantidadeParcelas > Math.round(valor * 100)) throw new ErroApi(400, 'O valor total precisa ter pelo menos R$ 0,01 por parcela.');
  if (quantidadeParcelas > 1 && (corpo.recorrente === true || corpo.recorrente === 'true')) throw new ErroApi(400, 'Uma transação não pode ser parcelada e recorrente ao mesmo tempo.');
  if (quantidadeParcelas > 1 && metaId) throw new ErroApi(400, 'Receitas parceladas não podem ser enviadas diretamente para uma meta.');
  if (!dataTransacaoValida(data)) throw new ErroApi(400, 'Informe uma data válida.');
  if (!dataTransacaoValida(dataParcela(data, quantidadeParcelas - 1))) throw new ErroApi(400, 'A data da última parcela excede o calendário permitido.');
  if (observacoes && observacoes.length > 5000) throw new ErroApi(400, 'A observação deve ter até 5000 caracteres.');
  if (arquivo && !arquivo.size) throw new ErroApi(400, 'O arquivo está vazio.');
  let anexoValidado: { tipo: string; checksum: string } | null = null;
  if (arquivo) {
    try {
      anexoValidado = validarAnexo(arquivo);
    } catch (falha) {
      throw new ErroApi(400, falha instanceof Error ? falha.message : 'Anexo inválido.');
    }
  }
  if (corpo.status !== undefined && corpo.status !== 'Pendente' && corpo.status !== 'Confirmada') throw new ErroApi(400, 'Status inválido.');
  if (metaId && corpo.status === 'Pendente') throw new ErroApi(400, 'Somente receitas confirmadas podem ser enviadas para uma meta.');
  const conexao = await bancoDados.getConnection();
  let arquivoArmazenado: string | undefined;
  try {
    await conexao.beginTransaction();
    if (metaId) {
      const [[relogio]] = await conexao.query<RowDataPacket[]>("SELECT DATE_FORMAT(CURDATE(), '%Y-%m-%d') AS hoje");
      if (data > relogio.hoje) throw new ErroApi(400, 'Receitas futuras não podem ser enviadas para uma meta.');
    }
    // Evita a criação simultânea de contas e categorias para o mesmo usuário.
    const [[usuario]] = await conexao.query<RowDataPacket[]>('SELECT id_usuario FROM usuarios WHERE id_usuario = ? FOR UPDATE', [idUsuario]);
    if (!usuario) throw new ErroApi(401, 'Usuário não encontrado.');
    const [[tipo]] = await conexao.query<RowDataPacket[]>('SELECT id_tipo_transacao AS id FROM tipos_transacao WHERE nome = ? LIMIT 1', [nomeTipo]);
    const [[status]] = await conexao.query<RowDataPacket[]>('SELECT id_status_transacao AS id FROM status_transacao WHERE nome = ? LIMIT 1', [corpo.status === 'Pendente' ? 'Pendente' : 'Confirmada']);
    if (!tipo || !status) throw new ErroApi(409, 'Dados iniciais do banco não foram encontrados.');
    let meta: RowDataPacket | undefined;
    if (metaId) {
      [[meta]] = await conexao.query<RowDataPacket[]>(`SELECT id_meta AS id, nome, valor_objetivo AS objetivo
         FROM metas
         WHERE id_meta = ? AND id_usuario = ? AND status = 'em_andamento'
         FOR UPDATE`, [metaId, idUsuario]);
      if (!meta) throw new ErroApi(400, 'A meta selecionada não está disponível.');
    }
    let [[categoria]] = idCategoria ? await conexao.query<RowDataPacket[]>('SELECT id_categoria AS id FROM categorias WHERE id_categoria = ? AND id_tipo_transacao = ? AND ativa = TRUE AND (id_usuario IS NULL OR id_usuario = ?)', [idCategoria, tipo.id, idUsuario]) : await conexao.query<RowDataPacket[]>('SELECT id_categoria AS id FROM categorias WHERE nome = ? AND id_tipo_transacao = ? AND ativa = TRUE AND (id_usuario IS NULL OR id_usuario = ?) ORDER BY padrao DESC LIMIT 1', [nomeCategoria, tipo.id, idUsuario]);
    if (!categoria && idCategoria) throw new ErroApi(400, 'Categoria indisponível para esta transação.');
    if (!categoria) {
      const [criado] = await conexao.execute<ResultSetHeader>('INSERT INTO categorias (id_usuario, id_tipo_transacao, nome) VALUES (?, ?, ?)', [idUsuario, tipo.id, nomeCategoria]);
      categoria = {
        id: criado.insertId
      } as RowDataPacket;
    }
    const [[tipoConta]] = idTipoConta ? await conexao.query<RowDataPacket[]>('SELECT id_tipo_conta AS id, nome FROM tipos_conta WHERE id_tipo_conta = ?', [idTipoConta]) : await conexao.query<RowDataPacket[]>('SELECT id_tipo_conta AS id, nome FROM tipos_conta ORDER BY id_tipo_conta LIMIT 1');
    if (!tipoConta) throw new ErroApi(400, 'Tipo de conta indisponível.');
    let [[conta]] = await conexao.query<RowDataPacket[]>(`SELECT id_conta AS id FROM contas WHERE id_usuario = ? AND ativa = TRUE ${idTipoConta ? 'AND id_tipo_conta = ?' : ''} ORDER BY id_conta LIMIT 1`, idTipoConta ? [idUsuario, idTipoConta] : [idUsuario]);
    if (!conta) {
      const [criado] = await conexao.execute<ResultSetHeader>('INSERT INTO contas (id_usuario, id_tipo_conta, nome) VALUES (?, ?, ?)', [idUsuario, tipoConta.id, idTipoConta ? tipoConta.nome : 'Conta principal']);
      conta = {
        id: criado.insertId
      } as RowDataPacket;
    }
    // Divisão exata em centavos: a parte inteira é distribuída por todas as parcelas;
    // o resto (centavos que não dividem igualmente) vai às primeiras parcelas.
    // Com isso, a soma das parcelas sempre é idêntica ao valor informado.
    const valorTotalCentavos = Math.round(valor * 100);
    const primeiroId = (await conexao.execute<ResultSetHeader>(`INSERT INTO transacoes (id_usuario, id_conta, id_categoria, id_tipo_transacao, id_status_transacao, descricao, valor, data_transacao, observacao, parcela_atual, total_parcelas)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [idUsuario, conta.id, categoria.id, tipo.id, status.id, descricao, quantidadeParcelas > 1 ? (Math.floor(valorTotalCentavos / quantidadeParcelas) + (valorTotalCentavos % quantidadeParcelas > 0 ? 1 : 0)) / 100 : valor, data, observacoes, quantidadeParcelas > 1 ? 1 : null, quantidadeParcelas > 1 ? quantidadeParcelas : null]))[0];
    let statusParcela = status.id;
    if (quantidadeParcelas > 1) {
      const [[pendente]] = await conexao.query<RowDataPacket[]>("SELECT id_status_transacao AS id FROM status_transacao WHERE nome = 'Pendente' LIMIT 1");
      statusParcela = pendente.id;
    }
    // A primeira parcela já foi inserida acima. As demais recebem datas mensais,
    // status pendente e o mesmo número total, para a interface exibir “n de N”.
    for (let parcela = 2; parcela <= quantidadeParcelas; parcela++) {
      const centavosParcela = Math.floor(valorTotalCentavos / quantidadeParcelas) + (parcela <= valorTotalCentavos % quantidadeParcelas ? 1 : 0);
      await conexao.execute(`INSERT INTO transacoes (id_usuario, id_conta, id_categoria, id_tipo_transacao, id_status_transacao, descricao, valor, data_transacao, observacao, parcela_atual, total_parcelas)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [idUsuario, conta.id, categoria.id, tipo.id, statusParcela, descricao, centavosParcela / 100, dataParcela(data, parcela - 1), observacoes, parcela, quantidadeParcelas]);
    }
    const idTransacao = primeiroId.insertId;
    if (metaId && meta) {
      await conexao.execute(`INSERT INTO movimentacoes_metas (id_meta, id_transacao, tipo, valor, data_movimentacao, descricao)
         VALUES (?, ?, 'deposito', ?, ?, ?)`, [metaId, idTransacao, valor, data, descricao]);
      const [[totalMeta]] = await conexao.query<RowDataPacket[]>(`SELECT COALESCE(SUM(CASE WHEN tipo = 'deposito' THEN valor ELSE -valor END), 0) AS atual
         FROM movimentacoes_metas
         WHERE id_meta = ?`, [metaId]);
      if (Number(totalMeta?.atual || 0) >= Number(meta.objetivo)) {
        await conexao.execute("UPDATE metas SET status = 'concluida' WHERE id_meta = ? AND id_usuario = ?", [metaId, idUsuario]);
      }
    }
    if (corpo.recorrente === true || corpo.recorrente === 'true') {
      await conexao.execute("INSERT INTO recorrencias (id_usuario, id_transacao_origem, frequencia, data_inicio) VALUES (?, ?, 'mensal', ?)", [idUsuario, idTransacao, data]);
    }
    let idAnexo: number | undefined;
    if (arquivo) {
      arquivoArmazenado = await armazenarAnexo(arquivo);
      const [anexo] = await conexao.execute<ResultSetHeader>('INSERT INTO anexos_transacao (id_transacao, nome_arquivo, caminho_arquivo, tipo_arquivo, tamanho_arquivo, checksum_sha256) VALUES (?, ?, ?, ?, ?, ?)', [idTransacao, nomeAnexo(arquivo.originalname), arquivoArmazenado, anexoValidado!.tipo, arquivo.size, anexoValidado!.checksum]);
      idAnexo = anexo.insertId;
    }
    const [[tipoNotificacao]] = await conexao.query<RowDataPacket[]>("SELECT id_tipo_notificacao AS id FROM tipos_notificacao WHERE nome = 'Financeira' LIMIT 1");
    const [[preferencias]] = await conexao.query<RowDataPacket[]>('SELECT notificacoes_ativas FROM configuracoes WHERE id_usuario = ?', [idUsuario]);
    if (tipoNotificacao && (!preferencias || preferencias.notificacoes_ativas)) {
      await conexao.execute('INSERT INTO notificacoes (id_usuario, id_tipo_notificacao, titulo, descricao) VALUES (?, ?, ?, ?)', [idUsuario, tipoNotificacao.id, `${nomeTipo} adicionada`, `${descricao} no valor total de R$ ${valor.toFixed(2)}`]);
    }
    await conexao.commit();
    return {
      mensagem: quantidadeParcelas > 1 ? `${nomeTipo} dividida em ${quantidadeParcelas} parcelas mensais.` : metaId ? `${nomeTipo} salva e adicionada à meta com sucesso.` : `${nomeTipo} salva com sucesso.`,
      id: idTransacao,
      anexoId: idAnexo
    };
  } catch (falha) {
    try {
      await conexao.rollback();
    } finally {
      if (arquivoArmazenado) await removerAnexo(arquivoArmazenado);
    }
    throw falha;
  } finally {
    conexao.release();
  }
}

export async function atualizarTransacao(idUsuario: number, idTransacao: unknown, corpo: Record<string, unknown>, arquivo?: Express.Multer.File) {
  const id = identificadorPositivo(idTransacao);
  if (!id) throw new ErroApi(400, 'Transação inválida.');
  const descricao = typeof corpo.descricao === 'string' ? corpo.descricao.trim() : '';
  const valor = converterValorMonetario(corpo.valor);
  const data = normalizarData(corpo.data);
  const observacoes = typeof corpo.observacao === 'string' ? corpo.observacao.trim() : null;
  const idCategoria = identificadorPositivo(corpo.categoriaId);
  const idTipoConta = identificadorPositivo(corpo.tipoContaId);
  const metaId = corpo.metaId === undefined || corpo.metaId === null || corpo.metaId === '' ? null : identificadorPositivo(corpo.metaId);
  const statusNome = corpo.status;
  const recorrente = corpo.recorrente === true || corpo.recorrente === 'true';
  if (descricao.length < 2 || descricao.length > 255) throw new ErroApi(400, 'A descrição deve ter entre 2 e 255 caracteres.');
  if (!Number.isFinite(valor) || valor <= 0 || valor > 9999999999.99) throw new ErroApi(400, 'Informe um valor válido.');
  if (!dataTransacaoValida(data)) throw new ErroApi(400, 'Informe uma data válida.');
  if (observacoes && observacoes.length > 5000) throw new ErroApi(400, 'A observação deve ter até 5000 caracteres.');
  if (!idCategoria) throw new ErroApi(400, 'Selecione uma categoria válida.');
  if (!idTipoConta) throw new ErroApi(400, 'Selecione um tipo de conta válido.');
  if (corpo.metaId !== undefined && corpo.metaId !== null && corpo.metaId !== '' && !metaId) throw new ErroApi(400, 'Selecione uma meta válida.');
  if (statusNome !== 'Pendente' && statusNome !== 'Confirmada') throw new ErroApi(400, 'Status inválido.');
  if (arquivo && !arquivo.size) throw new ErroApi(400, 'O arquivo está vazio.');
  let anexoValidado: { tipo: string; checksum: string } | null = null;
  if (arquivo) {
    try {
      anexoValidado = validarAnexo(arquivo);
    } catch (falha) {
      throw new ErroApi(400, falha instanceof Error ? falha.message : 'Anexo inválido.');
    }
  }

  const conexao = await bancoDados.getConnection();
  let arquivoArmazenado: string | undefined;
  try {
    await conexao.beginTransaction();
    const [[transacao]] = await conexao.query<RowDataPacket[]>(`SELECT t.id_transacao AS id, t.id_tipo_transacao AS tipoId,
        t.total_parcelas AS totalParcelas, tt.nome AS tipo
       FROM transacoes t JOIN tipos_transacao tt USING (id_tipo_transacao)
       WHERE t.id_transacao = ? AND t.id_usuario = ? FOR UPDATE`, [id, idUsuario]);
    if (!transacao) throw new ErroApi(404, 'Transação não encontrada.');
    if (metaId && transacao.tipo !== 'Receita') throw new ErroApi(400, 'Somente receitas podem ser enviadas para uma meta.');
    if (metaId && statusNome !== 'Confirmada') throw new ErroApi(400, 'Somente receitas confirmadas podem ser enviadas para uma meta.');
    if (metaId) {
      const [[relogio]] = await conexao.query<RowDataPacket[]>("SELECT DATE_FORMAT(CURDATE(), '%Y-%m-%d') AS hoje");
      if (data > relogio.hoje) throw new ErroApi(400, 'Receitas futuras não podem ser enviadas para uma meta.');
    }
    if (recorrente && Number(transacao.totalParcelas || 0) > 1) throw new ErroApi(400, 'Uma parcela não pode ser recorrente.');

    const [[categoria]] = await conexao.query<RowDataPacket[]>(`SELECT id_categoria AS id FROM categorias
       WHERE id_categoria = ? AND id_tipo_transacao = ? AND ativa = TRUE AND (id_usuario IS NULL OR id_usuario = ?)`, [idCategoria, transacao.tipoId, idUsuario]);
    if (!categoria) throw new ErroApi(400, 'Categoria indisponível para esta transação.');
    const [[tipoConta]] = await conexao.query<RowDataPacket[]>('SELECT id_tipo_conta AS id, nome FROM tipos_conta WHERE id_tipo_conta = ?', [idTipoConta]);
    if (!tipoConta) throw new ErroApi(400, 'Tipo de conta indisponível.');
    let [[conta]] = await conexao.query<RowDataPacket[]>('SELECT id_conta AS id FROM contas WHERE id_usuario = ? AND id_tipo_conta = ? AND ativa = TRUE ORDER BY id_conta LIMIT 1', [idUsuario, idTipoConta]);
    if (!conta) {
      const [criada] = await conexao.execute<ResultSetHeader>('INSERT INTO contas (id_usuario, id_tipo_conta, nome) VALUES (?, ?, ?)', [idUsuario, idTipoConta, tipoConta.nome]);
      conta = { id: criada.insertId } as RowDataPacket;
    }
    const [[status]] = await conexao.query<RowDataPacket[]>('SELECT id_status_transacao AS id FROM status_transacao WHERE nome = ?', [statusNome]);
    if (!status) throw new ErroApi(409, 'Status não configurado no banco.');
    let meta: RowDataPacket | undefined;
    if (metaId) {
      [[meta]] = await conexao.query<RowDataPacket[]>(`SELECT id_meta AS id, valor_objetivo AS objetivo FROM metas
         WHERE id_meta = ? AND id_usuario = ? AND (status = 'em_andamento' OR EXISTS (
           SELECT 1 FROM movimentacoes_metas WHERE id_transacao = ? AND id_meta = metas.id_meta AND tipo = 'deposito'
         )) FOR UPDATE`, [metaId, idUsuario, id]);
      if (!meta) throw new ErroApi(400, 'A meta selecionada não está disponível.');
    }

    // Reutiliza também regras desativadas, preservando o cursor dos meses já gerados.
    // Se houver regras legadas duplicadas, mantém somente a mais avançada.
    const [recorrenciasAtuais] = await conexao.query<RowDataPacket[]>('SELECT id_recorrencia AS id FROM recorrencias WHERE id_transacao_origem = ? AND id_usuario = ? ORDER BY ultima_geracao DESC, id_recorrencia DESC FOR UPDATE', [id, idUsuario]);
    if (recorrente && !recorrenciasAtuais.length) {
      await conexao.execute("INSERT INTO recorrencias (id_usuario, id_transacao_origem, frequencia, data_inicio) VALUES (?, ?, 'mensal', ?)", [idUsuario, id, data]);
    } else if (!recorrente && recorrenciasAtuais.length) {
      await conexao.execute('UPDATE recorrencias SET ativa = FALSE WHERE id_transacao_origem = ? AND id_usuario = ?', [id, idUsuario]);
    } else if (recorrente && recorrenciasAtuais.length) {
      await conexao.execute('UPDATE recorrencias SET ativa = FALSE WHERE id_transacao_origem = ? AND id_usuario = ?', [id, idUsuario]);
      await conexao.execute('UPDATE recorrencias SET data_inicio = ?, ativa = TRUE WHERE id_recorrencia = ? AND id_usuario = ?', [data, recorrenciasAtuais[0].id, idUsuario]);
    }

    const [[vinculoMeta]] = await conexao.query<RowDataPacket[]>('SELECT id_meta AS id FROM movimentacoes_metas WHERE id_transacao = ? AND tipo = \'deposito\' LIMIT 1 FOR UPDATE', [id]);
    const metaAnteriorId = vinculoMeta ? Number(vinculoMeta.id) : null;
    if (metaAnteriorId && metaAnteriorId !== metaId) {
      await conexao.execute("DELETE FROM movimentacoes_metas WHERE id_transacao = ? AND tipo = 'deposito'", [id]);
      await conexao.execute(`UPDATE metas SET status = IF((SELECT COALESCE(SUM(CASE WHEN tipo = 'deposito' THEN valor ELSE -valor END), 0)
         FROM movimentacoes_metas WHERE id_meta = ?) >= valor_objetivo, 'concluida', 'em_andamento')
         WHERE id_meta = ? AND id_usuario = ? AND status <> 'cancelada'`, [metaAnteriorId, metaAnteriorId, idUsuario]);
    }
    if (metaId) {
      if (metaAnteriorId === metaId) {
        await conexao.execute('UPDATE movimentacoes_metas SET valor = ?, data_movimentacao = ?, descricao = ? WHERE id_transacao = ? AND id_meta = ? AND tipo = \'deposito\'', [valor, data, descricao, id, metaId]);
      } else {
        await conexao.execute(`INSERT INTO movimentacoes_metas (id_meta, id_transacao, tipo, valor, data_movimentacao, descricao)
           VALUES (?, ?, 'deposito', ?, ?, ?)`, [metaId, id, valor, data, descricao]);
      }
      const [[totalMeta]] = await conexao.query<RowDataPacket[]>(`SELECT COALESCE(SUM(CASE WHEN tipo = 'deposito' THEN valor ELSE -valor END), 0) AS atual
         FROM movimentacoes_metas WHERE id_meta = ?`, [metaId]);
      await conexao.execute("UPDATE metas SET status = IF(? >= valor_objetivo, 'concluida', 'em_andamento') WHERE id_meta = ? AND id_usuario = ? AND status <> 'cancelada'", [Number(totalMeta?.atual || 0), metaId, idUsuario]);
    }

    await conexao.execute(`UPDATE transacoes SET id_conta = ?, id_categoria = ?, id_status_transacao = ?, descricao = ?, valor = ?, data_transacao = ?, observacao = ?
       WHERE id_transacao = ? AND id_usuario = ?`, [conta.id, idCategoria, status.id, descricao, valor, data, observacoes, id, idUsuario]);
    let anexo: { id: number; nome: string; tamanho: number } | undefined;
    if (arquivo) {
      arquivoArmazenado = await armazenarAnexo(arquivo);
      const nome = nomeAnexo(arquivo.originalname);
      const [inserido] = await conexao.execute<ResultSetHeader>('INSERT INTO anexos_transacao (id_transacao, nome_arquivo, caminho_arquivo, tipo_arquivo, tamanho_arquivo, checksum_sha256) VALUES (?, ?, ?, ?, ?, ?)', [id, nome, arquivoArmazenado, anexoValidado!.tipo, arquivo.size, anexoValidado!.checksum]);
      anexo = { id: inserido.insertId, nome, tamanho: arquivo.size };
    }
    await conexao.commit();
    return { mensagem: 'Lançamento atualizado com sucesso.', anexo };
  } catch (falha) {
    try {
      await conexao.rollback();
    } finally {
      if (arquivoArmazenado) await removerAnexo(arquivoArmazenado);
    }
    throw falha;
  } finally {
    conexao.release();
  }
}

export async function excluirTransacao(idUsuario: number, idTransacao: unknown) {
  const id = identificadorPositivo(idTransacao);
  if (!id) throw new ErroApi(400, 'Transação inválida.');
  const conexao = await bancoDados.getConnection();
  let anexos: string[] = [];
  try {
    await conexao.beginTransaction();
    const [[transacao]] = await conexao.query<RowDataPacket[]>(
      'SELECT id_transacao AS id FROM transacoes WHERE id_transacao = ? AND id_usuario = ? FOR UPDATE',
      [id, idUsuario]
    );
    if (!transacao) throw new ErroApi(404, 'Lançamento não encontrado.');

    const [linhasAnexo] = await conexao.query<RowDataPacket[]>(
      'SELECT caminho_arquivo AS caminho FROM anexos_transacao WHERE id_transacao = ?',
      [id]
    );
    anexos = linhasAnexo.map(linha => String(linha.caminho)).filter(Boolean);

    const [movimentacoesMeta] = await conexao.query<RowDataPacket[]>(
      "SELECT DISTINCT id_meta AS id FROM movimentacoes_metas WHERE id_transacao = ? AND tipo = 'deposito'",
      [id]
    );

    await conexao.execute("DELETE FROM movimentacoes_metas WHERE id_transacao = ? AND tipo = 'deposito'", [id]);
    await conexao.execute('DELETE FROM transacoes WHERE id_transacao = ? AND id_usuario = ?', [id, idUsuario]);

    for (const movimentacao of movimentacoesMeta) {
      const idMeta = Number(movimentacao.id);
      await conexao.execute(`UPDATE metas SET status = IF(status <> 'cancelada' AND
        (SELECT COALESCE(SUM(CASE WHEN tipo = 'deposito' THEN valor ELSE -valor END), 0)
         FROM movimentacoes_metas WHERE id_meta = ?) >= valor_objetivo, 'concluida',
        IF(status = 'cancelada', 'cancelada', 'em_andamento'))
        WHERE id_meta = ? AND id_usuario = ?`, [idMeta, idMeta, idUsuario]);
    }

    await conexao.commit();
  } catch (falha) {
    await conexao.rollback();
    anexos = [];
    throw falha;
  } finally {
    conexao.release();
  }

  for (const caminho of anexos) {
    await removerAnexo(caminho).catch(() => undefined);
  }
  return { mensagem: 'Lançamento apagado com sucesso.' };
}
