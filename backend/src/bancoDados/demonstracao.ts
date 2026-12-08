import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { bancoDados } from './bancoDados';

// Perfil isolado. Nunca modifica dados de usuários existentes nem duplica a carga.
async function carregar() {
  const conexao = await bancoDados.getConnection();
  try {
    await conexao.beginTransaction();
    const email = 'demo@nexus.example';
    const [[existente]] = await conexao.query<RowDataPacket[]>('SELECT id_usuario FROM usuarios WHERE email = ?', [email]);
    if (existente) { console.log('O perfil de demonstração já existe. Nenhum dado foi alterado.'); await conexao.rollback(); return; }
    const senha = randomBytes(12).toString('base64url');
    const [usuario] = await conexao.execute<ResultSetHeader>('INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)', ['Marina • Demonstração', email, await bcrypt.hash(senha, 10)]);
    const id = usuario.insertId;
    await conexao.execute('INSERT INTO configuracoes (id_usuario) VALUES (?)', [id]);
    const [[tipoConta]] = await conexao.query<RowDataPacket[]>("SELECT id_tipo_conta AS id FROM tipos_conta WHERE nome = 'Conta Corrente' LIMIT 1");
    if (!tipoConta) throw new Error('Importe o esquema inicial em uma base vazia antes da demonstração.');
    const [conta] = await conexao.execute<ResultSetHeader>('INSERT INTO contas (id_usuario,id_tipo_conta,nome,saldo_inicial) VALUES (?,?,?,?)', [id,tipoConta.id,'Conta principal • Exemplo',450]);
    const [[relogio]] = await conexao.query<RowDataPacket[]>("SELECT DATE_FORMAT(CURDATE(), '%Y-%m-%d') AS hoje");
    const hoje = String(relogio.hoje);
    const [ano, mes] = hoje.split('-').map(Number);
    const categorias = new Map<string, number>();
    const [tipos] = await conexao.query<RowDataPacket[]>('SELECT id_tipo_transacao AS id,nome FROM tipos_transacao');
    const [status] = await conexao.query<RowDataPacket[]>('SELECT id_status_transacao AS id,nome FROM status_transacao');
    // Valores ilustrativos de um orçamento mensal, não estatísticas de custo de vida.
    const itens: [string,string,string,number,number][] = [
      ['Receita','Salário','Salário líquido',3800,5],
      ['Despesa','Moradia','Aluguel do apartamento',1200,6],
      ['Despesa','Serviços','Condomínio',280,8],
      ['Despesa','Serviços','Energia elétrica',146.72,12],
      ['Despesa','Serviços','Internet residencial',99.90,10],
      ['Despesa','Serviços','Plano de celular',49.90,15],
      ['Despesa','Alimentação','Supermercado da semana',185.40,7],
      ['Despesa','Alimentação','Reposição de mercado',172.65,14],
      ['Despesa','Alimentação','Feira e supermercado',198.30,21],
      ['Despesa','Alimentação','Compras de fim de mês',167.80,28],
      ['Despesa','Transporte','Recarga de transporte',180,3],
      ['Despesa','Saúde','Farmácia',68.45,18],
      ['Despesa','Lazer','Cinema e lanche',82,23],
      ['Despesa','Educação','Curso de inglês',190,9],
      ['Despesa','Assinaturas','Streaming de música',21.90,16],
    ];
    for (let deslocamento = -5; deslocamento <= 0; deslocamento++) {
      for (let i = 0; i < itens.length; i++) {
        const [tipo,categoria,descricao,base,dia] = itens[i];
        const tipoId = tipos.find(t => t.nome === tipo)!.id;
        const chave = `${tipo}:${categoria}`;
        if (!categorias.has(chave)) {
          const [cat] = await conexao.execute<ResultSetHeader>('INSERT INTO categorias (id_usuario,id_tipo_transacao,nome,padrao,ativa) VALUES (?,?,?,FALSE,TRUE)',[id,tipoId,categoria]);
          categorias.set(chave,cat.insertId);
        }
        const data = new Date(Date.UTC(ano,mes-1+deslocamento,dia)).toISOString().slice(0,10);
        const variavel = ['Alimentação','Saúde','Lazer','Serviços'].includes(categoria) && i !== 2 && i !== 4 && i !== 5;
        const valor = Math.round(base * (variavel ? 1 + deslocamento * 0.012 + ((i + deslocamento + 6) % 3) * 0.015 : 1) * 100) / 100;
        const statusId = status.find(s => s.nome === (data <= hoje ? 'Confirmada' : 'Pendente'))!.id;
        await conexao.execute('INSERT INTO transacoes (id_usuario,id_conta,id_categoria,id_tipo_transacao,id_status_transacao,descricao,valor,data_transacao,observacao) VALUES (?,?,?,?,?,?,?,?,?)', [id,conta.insertId,categorias.get(chave),tipoId,statusId,descricao,valor,data,'Dado fictício do perfil de demonstração']);
      }
    }
    for (const [nome, valor] of [['Reserva de emergência',15000],['Notebook para estudar',4500],['Viagem de férias',8000]] as const) {
      await conexao.execute("INSERT INTO metas (id_usuario,nome,valor_objetivo,data_inicio,status) VALUES (?,?,?,CURDATE(),'em_andamento')",[id,nome,valor]);
    }
    await conexao.commit();
    console.log(`Demonstração criada: 6 meses, 90 lançamentos e 3 metas.\nLogin: ${email}\nSenha gerada: ${senha}\nGuarde a senha; ela não será exibida novamente.`);
  } catch (erro) { await conexao.rollback(); throw erro; }
  finally { conexao.release(); }
}
carregar().catch(erro => { console.error('Não foi possível carregar a demonstração:', erro.code || erro.message); process.exitCode = 1; }).finally(() => bancoDados.end());
