# Backend do Nexus Finance

API Express em TypeScript para autenticação, perfil, finanças, metas, notificações e preferências. Consulte o [guia completo do app](../docs/DOCUMENTACAO_FUNCIONALIDADES.md) para a arquitetura e as regras de uso.

## Como executar

1. Inicie o MySQL (no XAMPP, use **Start** no módulo MySQL). Apenas na primeira instalação, importe `../bancoDados/estrutura.sql`: esse arquivo apaga e recria o banco, portanto não o execute sobre dados que deseja preservar.
2. Crie `.env` e configure `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `RECOVERY_TOKEN_SECRET`, `EMAIL_USER` e `EMAIL_PASSWORD`. Em produção, `JWT_SECRET` e `RECOVERY_TOKEN_SECRET` precisam ter ao menos 32 caracteres, `APP_ORIGINS` deve listar as origens web permitidas separadas por vírgula e `DB_SSL=true` ativa TLS com validação de certificado para o banco.
3. Dentro desta pasta, execute `npm install`, `npm run migrate` e depois `npm run dev`. A migração adiciona a coluna de foto e atualiza o esquema existente preservando os dados; também pode ser executada como `npm run build` seguido de `node dist/bancoDados/migrar.js`.

A API ficará disponível em `http://localhost:3000`.

Em desenvolvimento, a API aceita origens web locais em `localhost`, `127.0.0.1` e `[::1]` em qualquer porta, inclusive quando o Expo muda de porta. Em produção, as origens web precisam estar em `APP_ORIGINS`.

O backend precisa continuar aberto em um terminal enquanto o aplicativo Expo estiver sendo usado em outro terminal. Para celular físico, copie `../NexusFinance/.env.example` para `../NexusFinance/.env` e troque o IP de exemplo pelo IPv4 do computador.

## Rotas

- `POST /auth/cadastro` — recebe `nome`, `email`, `senha` e `confirmarSenha`; `dataNascimento` é opcional.
- `POST /auth/login` — recebe `email` e `senha` e devolve o token JWT.
- `GET /auth/sessao` — recebe o header `Authorization: Bearer TOKEN`.
- `POST /auth/logout` — confirma o logout; o aplicativo deve apagar o token armazenado.
- `POST /auth/recuperar-senha` — recebe `email` e envia um código de 6 dígitos.
- `POST /auth/validar-codigo` — recebe `email` e `codigo`.
- `POST /auth/nova-senha` — recebe `email`, `codigo`, `senha` e `confirmarSenha`.
- `GET /financeiro/resumo` — totais do mês, mês anterior, categorias, histórico e meta ativa.
- `GET /financeiro/transacoes` — lista as transações do usuário autenticado.
- `POST /financeiro/transacoes` — salva receita ou despesa, o tipo de conta, a categoria e um anexo opcional.
- `PATCH /financeiro/transacoes/:id/confirmar` — confirma uma pendência do usuário com data até hoje. Repetir a confirmação não duplica valores; futuras e canceladas retornam 409.
- `GET /financeiro/opcoes?tipo=Receita` (ou `Despesa`) — categorias padrão e pessoais, e tipos de conta do banco.
- `POST /financeiro/categorias` — recebe `tipo` e `nome`; cria uma categoria do usuário ou reutiliza uma já existente.
- `GET /financeiro/anexos/:id` — baixa um anexo somente para o dono da transação.
- `GET/PUT /configuracoes` — consulta/salva `{ "notificacoes": true }`; controla novos avisos financeiros dentro do app.
- `GET/POST /metas` — consulta e cria metas.
- `GET /notificacoes` — consulta as notificações reais do usuário.
- `GET/PUT /usuarios/me` — consulta e atualiza o cadastro do usuário.
- `PUT /usuarios/me/foto` — recebe um JPG ou PNG de até 2 MiB no campo multipart `foto` e retorna `fotoPerfil`. A foto é persistida no banco e reaparece no login e na restauração da sessão.
- `GET/POST /privacidade/solicitacoes` — consulta e registra pedidos de acesso, exportação, correção ou eliminação. A equipe responsável deve avaliar e concluir cada pedido.

Todas as rotas após as rotas de autenticação exigem o header `Authorization: Bearer TOKEN`.

## Recuperação de senha

O código é enviado por SMTP, expira em 15 minutos e é armazenado como HMAC.

## Sessão no aplicativo

O aplicativo já salva o `token` retornado usando `expo-secure-store` no Android/iOS. Ao abrir o app, ele chama `GET /auth/sessao`; no logout, apaga o token do aparelho.

## Contas, categorias e arquivos

O cadastro da transação recebe `tipo`, `valor`, `descricao`, `data`, `categoriaId`, `tipoContaId`, `recorrente`, `parcelas` (opcional, de 1 a 60), `status` e `observacao`. Em transações parceladas, `valor` é o total, dividido em lançamentos mensais; cada parcela fica identificada no fluxo financeiro. Parcelamento e recorrência fixa são opções mutuamente exclusivas. Sem arquivo, use JSON. Com arquivo, use multipart/form-data com o campo `arquivo`; o cliente deve deixar o fetch definir o boundary. Aceita um arquivo não vazio de até 10 MiB. O tipo de conta escolhido usa uma conta ativa desse tipo do usuário, criando-a quando necessário.

As categorias personalizadas ficam no MySQL e aparecem apenas para seu dono e para o tipo de transação escolhido. Os arquivos ficam em `backend/uploads/transacoes` (ou em `UPLOAD_DIR`), com os metadados em `anexos_transacao`. São aceitos somente PDF, PNG e JPEG de até 10 MiB, com a assinatura do arquivo validada e SHA-256 registrado. Mantenha o diretório fora de uma área pública, com permissões restritas, criptografia e rotina de varredura antimalware. Para bancos existentes, execute `npm run migrate` antes de iniciar a API.

## Privacidade e produção

O sistema registra solicitações de direitos do titular, mas isso não executa exclusões automaticamente. Antes de concluir uma solicitação, valide a identidade, verifique obrigações de retenção, remova também anexos e defina a resposta ao titular. Publique um aviso de privacidade e mantenha processo de incidentes, inventário de tratamentos, prazos de retenção e contratos com fornecedores. Essas medidas organizacionais são necessárias: mudanças técnicas, isoladamente, não tornam o serviço plenamente conforme à LGPD.

## Regras financeiras

- `saldoTotal`: saldo inicial de todas as contas mais receitas menos despesas confirmadas com data até hoje, incluindo meses anteriores. Contas inativas preservam seu histórico no patrimônio total.
- `saldoReservadoMetas`: zero; as metas acompanham o saldo automaticamente e não reservam dinheiro.
- `saldoDisponivel`: igual ao saldo total das contas. As metas não descontam valores.
- `atual` e `anterior`: receitas, despesas e resultado **realizados** de cada mês. O mês atual vai até hoje; a comparação usa o mês anterior completo. `saldo` nesses objetos é o resultado mensal, não o saldo disponível.
- `previsao`: todos os lançamentos não cancelados do mês, realizados e a realizar. `saldoPrevisto`: saldo disponível (após metas reservadas) mais pendências (inclusive atrasadas) e lançamentos futuros até o fim do mês. Valores posteriores ao mês ficam fora dessa previsão.
- Categorias e os seis meses de histórico consideram apenas confirmados até hoje; meses vazios têm zero. Resultado anterior zero retorna percentual `null`, exibido como “Sem base de comparação”.
- Datas financeiras seguem `CURDATE()` do MySQL; configure o fuso do banco para o calendário usado pelo negócio.
- Valores monetários aceitam no máximo duas casas, tanto em JSON numérico quanto em texto. Excesso de precisão é rejeitado com HTTP 400; diferenças são calculadas em centavos.
- Metas só recebem receitas confirmadas, com data até hoje. O valor inicial já igual ou superior ao objetivo cria a meta concluída. A descrição do aporte preserva os 255 caracteres da transação sem acrescentar prefixo.
- Recorrências mensais são processadas na inicialização, a cada hora e antes das consultas de resumo/transações. O processo recupera meses atrasados e gera até o fim do mês atual, respeitando `ativa` e `data_fim`. Os novos lançamentos são pendentes e não repetem aportes em metas nem anexos. Dias 29–31 são ajustados ao último dia de meses curtos, preservando o dia original nos demais meses.
- O cursor `ultima_geracao` e as inserções são gravados na mesma transação com bloqueio da regra, evitando duplicação em tentativas repetidas e processos concorrentes. Execute a migração antes de iniciar esta versão em um banco existente.

## Verificar a compilação

`npm run build` verifica e compila o TypeScript.

Se aparecer `ECONNREFUSED` na porta 3306, confirme que o MySQL está iniciado e que `DB_HOST`/`DB_PORT` correspondem ao serviço em execução.


## Demonstração e metas automáticas

Execute `npm run seed:demo` com o MySQL disponível. O comando cria um perfil separado (`demo@nexus.example`) com senha aleatória exibida uma única vez no terminal, seis meses de despesas e salário, 90 lançamentos e três metas. As datas acompanham o mês do banco; lançamentos futuros ficam pendentes. A carga não altera usuários existentes e não duplica o perfil ao ser repetida.

As metas agora usam `min(objetivo, max(0, saldoTotal))` como progresso. O status retornado pela API é recalculado a cada consulta, inclusive para reabrir metas quando o saldo diminui. Todas comparam o mesmo saldo, sem reservas e sem somar os progressos. O campo manual `atual` não é mais usado na criação/edição. Vínculos antigos de receitas ficam apenas no histórico.

`economiaDiaria` retorna o resultado confirmado do mês dividido pelo dia da data de referência do banco, com arredondamento para centavos. Não é previsão nem rendimento de investimento. O guia inicial é salvo por usuário e dispositivo e pode ser reaberto na tela inicial.
