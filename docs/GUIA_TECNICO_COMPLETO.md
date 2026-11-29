# Guia técnico completo do Nexus Finance

> Documento de referência do código presente no projeto em 29/11/2026. Descreve as regras observáveis na implementação. Arquivos de documentação antigos podem divergir do código; divergências conhecidas estão destacadas no final.

## 1. Visão geral

O Nexus Finance é uma aplicação pessoal de controle financeiro composta por aplicativo multiplataforma, API e banco MySQL.

| Parte | Local | Papel | Tecnologia |
|---|---|---|---|
| Aplicativo | `NexusFinance/` | Interface web, Android e iOS; navegação, formulários e relatórios | React 19, React Native 0.83 e Expo 55 |
| API | `backend/` | Autenticação, regras de negócio, cálculos, validação e acesso aos dados | Node.js, TypeScript, Express 5 e mysql2 |
| Banco | `bancoDados/` | Esquema relacional, dados de referência e sementes de teste | MySQL/InnoDB |
| Documentação | `docs/` | Guia funcional, estrutura e material técnico | Markdown |

### Caminho de uma operação

1. A pessoa interage com uma tela em `NexusFinance/src/app/`.
2. A tela atualiza estado React ou chama um hook/componente.
3. Um serviço em `src/servicos/` prepara JSON ou `FormData`; rotas protegidas incluem o JWT.
4. `requisicaoApi()` escolhe URL, envia HTTP e transforma respostas/erros em objetos JavaScript.
5. Express aplica CORS, limites de corpo e roteamento. A autenticação identifica o titular quando necessário.
6. A rota valida a entrada e chama uma regra de serviço ou executa consultas parametrizadas.
7. MySQL persiste os dados. Operações relacionadas usam transações com commit/rollback.
8. A resposta JSON volta à tela, que atualiza dados ou apresenta erro.

As validações da interface melhoram a experiência; regras que protegem dados são repetidas na API. Os cálculos oficiais do resumo ficam no backend.

## 2. Aplicativo: navegação e áreas

O Expo Router gera rotas a partir de `NexusFinance/src/app/`. `_layout.jsx` monta provedores e navegação. `index.jsx` decide para onde ir conforme a sessão. `+html.jsx` ajusta o documento HTML web. Grupos com parênteses, como `(tabs)`, organizam rotas sem compor o endereço visível.

| Rota/arquivo | Responsabilidade |
|---|---|
| `auth/boasVindas.jsx`, `cadastro.jsx`, `criarSenha.jsx`, `login.jsx` | Entrada, cadastro em etapas e autenticação |
| `auth/recuperarSenha.jsx`, `novaSenha.jsx`, `alterarSenha.jsx` | Recuperação com código e troca de senha |
| `(tabs)/inicial.jsx` | Resumo de saldo, previsão, atalhos e metas em destaque |
| `(tabs)/painel.jsx` | Indicadores financeiros, comparativos e exportação de relatório |
| `(tabs)/fluxoFinanceiro.jsx` | Lista, filtros, detalhes, edição, confirmação e exclusão de lançamentos |
| `(tabs)/metas.jsx` | Criação, edição, progresso, abas e exclusão de metas |
| `(tabs)/categoria.jsx` | Consulta das categorias por tipo |
| `(tabs)/perfil.jsx`, `menus/meuCadastro.jsx` | Perfil, avatar e cadastro pessoal |
| `(tabs)/configuracoes.jsx` | Preferências, exportação CSV e solicitação de privacidade |
| `(tabs)/notificacoes.jsx` | Consulta e marcação de notificações lidas |
| `receita/novaReceita.jsx`, `despesa/novaDespesa.jsx` | Formulários de lançamento |
| `menus/centralAjuda.jsx`, `menus/sobreApp.jsx` | Ajuda e informações do app |

### Contextos e hooks

- `contextos/ContextoSessao.jsx`: `ProvedorSessao()` restaura sessão via `/auth/sessao`; `iniciarSessao(token, usuario)` persiste token e usuário; `encerrarSessao()` limpa token e estado; `useSessao()` consome o contexto.
- `contextos/ContextoTema.jsx`: `ProvedorTema()` restaura/salva a preferência, deriva cores, fornece tema do React Navigation e permite trocar tema; `useTema()` e `useEstilosTema()` acessam tema/estilos. Armazenamento usa SecureStore em nativo e `localStorage` na web.
- `ganchos/useResumoFinanceiro.js`: `useResumoFinanceiro()` consulta `/financeiro/resumo` quando a tela está focada, guarda dados/carregamento/erro e oferece `recarregar()`. A variável `ativo` evita atualizar estado de tela desmontada ou fora de foco.
- `ganchos/useOpcoesTransacao.js`: `useOpcoesTransacao(tipo)` consulta opções para formulários, cria categoria, seleciona comprovante e prepara envio.

## 3. Componentes compartilhados

| Arquivo | Papel |
|---|---|
| `AbasLista.jsx`, `Paginacao.jsx` | Navegação de grupos e páginas de listas |
| `BarraNavegacao.jsx`, `CabecalhoTela.jsx` | Navegação principal e cabeçalhos |
| `LayoutFormulario.jsx`, `CampoData.jsx`, `Calendario.jsx`, `geometriaTeclado.mjs` | Ajuste ao teclado, entrada e seleção de datas |
| `OpcoesTransacao.jsx` | Seletores de categoria/conta e anexos |
| `ModalAviso.jsx` | Avisos e confirmações |
| `AvatarPerfil.jsx` | Foto ou avatar padrão |
| `CartaoPainel.jsx`, `VisaoFinanceira.jsx`, `ResumoPeriodoHistorico.jsx` | Cartões e indicadores do painel |
| `GraficoMedido.jsx`, `AnelProgresso.jsx` | Gráficos e progresso visual |
| `TelaAnimada.jsx` | Transições e cartões animados |
| `FormularioNovaSenha.jsx` | Formulário reutilizável de senha e início de sessão após atualização |

Os estilos ficam em `src/style/style.js`; `src/tema/paletas.js` contém paletas claro/escuro e `temaValido()` valida preferência. Estilos descrevem cores, espaçamento e dimensões; não são o local das regras financeiras.

## 4. Serviços do aplicativo e funções

| Módulo | Funções e finalidade |
|---|---|
| `servicos/api.js` | `obterUrlApi()` resolve URL por configuração Expo, navegador, host Expo e emulador Android; `requisicaoApi(caminho, opcoes)` executa fetch, trata JSON, multipart e erros HTTP. |
| `servicos/financeiro.js` | `apiAutenticada()` inclui `Authorization: Bearer`; `formatarReais()` formata BRL; `formatarData()` exibe data ISO local; `hoje()` retorna data local ISO. |
| `servicos/sessao.js` | `salvarToken()`, `obterToken()`, `removerToken()` abstraem SecureStore/localStorage. |
| `servicos/fluxoAutenticacao.js` | Guarda, consulta e limpa dados temporários do cadastro e recuperação entre etapas. |
| `servicos/validacoes.js` | `validarEmail()`, `validarDataNascimento()` e `erroSenha()` validam antecipadamente no cliente; o servidor também valida. |
| `servicos/mascarasEntrada.mjs` | `mascararDigitos()`, `mascararEmail()`, `mascararTelefone()`, `agruparMilhares()`, `mascararMoeda()` e `aplicarMascara()` formatam entradas. |
| `servicos/entradaData.mjs` | `formatarEntradaData()` e `dataParaIso()` normalizam datas digitadas e verificam calendário. |
| `servicos/arquivos.js` | `baixarNoNavegador()` baixa blobs; `exportarCSV()` produz CSV; `abrirAnexo()` abre/compartilha comprovantes. O helper interno `cell()` escapa campos CSV. |
| `servicos/relatorio.js` | `escaparHtml()` codifica texto do usuário; `exportarDashboard(tipo,dados)` monta HTML/PDF e abre impressão web ou imprime/compartilha no nativo. |
| `componentes/geometriaTeclado.mjs` | `sobreposicaoTeclado()` mede cobertura do teclado; `deslocamentoCampoFocado()` calcula deslocamento para expor o campo ativo. |

Depois do cadastro ou da troca de senha pelo fluxo de nova senha, a API retorna `token` e `usuario`; o cliente inicia a sessão diretamente, sem voltar ao login.

### Painéis no código atual

- `painel.jsx` mostra receitas e despesas e oferece período de 3, 6 ou 12 meses; o gráfico permite percorrer meses horizontalmente quando não cabem na largura. A seleção local recorta o histórico enviado pela API.
- `VisaoFinanceira.jsx` mantém indicadores e o balanço do período. `ResumoPeriodoHistorico.jsx` tem seletor próprio 3/6/12 e calcula resultado acumulado, meses positivos, taxa de economia e melhor mês a partir de `historico`.
- Esses filtros são de apresentação: a API continua entregando até 12 meses.

## 5. Regras e cálculos financeiros

### Representação monetária

- MySQL armazena dinheiro em `DECIMAL(12,2)`.
- O backend usa `centavos(valor) = round(Number(valor) × 100)` para somas e diferenças; converte para reais ao compor a resposta.
- `converterValorMonetario()` aceita número ou texto brasileiro/internacional permitido, rejeita valor não finito, negativo, acima do limite ou com casas além de centavos.
- `diferencaMonetaria(a,b) = (centavos(a) − centavos(b))/100`, evitando erro acumulado de ponto flutuante.
- IDs devem ser inteiros positivos seguros (`identificadorPositivo`). Datas de transação são `AAAA-MM-DD`, ano mínimo 1000, verificadas em UTC para rejeitar dias impossíveis.

### Parcelamento

Para total `T` em centavos e `N` parcelas:

```text
base = floor(T / N)
resto = T mod N
parcela(i) = base + 1 centavo, quando i <= resto; senão base
```

As primeiras parcelas recebem centavos restantes. A soma é exatamente `T`; 1000 centavos em três parcelas resulta em R$ 3,34 + R$ 3,33 + R$ 3,33. O limite é 1–60 parcelas e cada parcela deve valer pelo menos um centavo. A primeira usa status informado; as seguintes ficam pendentes. Datas partem da data original, ajustando 29/30/31 ao último dia do mês. Parcelamento e recorrência são mutuamente exclusivos; receita parcelada não pode ser enviada diretamente para meta.

### Resumo de `/financeiro/resumo`

`resumoFinanceiro()` abre uma conexão e lê agregados em transação `REPEATABLE READ` com snapshot consistente, somente leitura. Isso faz as consultas do painel enxergarem o mesmo instante dos dados.

```text
saldoTotal = saldos_iniciais_das_contas + receitas_confirmadas_até_hoje − despesas_confirmadas_até_hoje
saldoReservadoMetas = 0
saldoDisponivel = saldoTotal
saldoPrevisto = saldoDisponivel + impacto_líquido_de_pendentes/futuros_no_mês_atual
resultado_mensal = receitas_realizadas − despesas_realizadas
```

- Transações canceladas não entram. Saldo total considera confirmadas até hoje, de qualquer mês; pendências não entram.
- `previsao` agrega não canceladas do mês corrente: realizadas (confirmadas até hoje) e a realizar (pendentes ou confirmadas no futuro). Receitas são somadas; despesas reduzem o saldo.
- Um item é realizado para o histórico quando status Confirmada e data até hoje. `historico` sempre contém 12 meses, inclusive sem movimento, com zero. `saldo = receitas − despesas`.
- A previsão termina no último dia do mês atual. Lançamentos posteriores não afetam `saldoPrevisto`.
- Categorias de despesa somam gastos realizados do mês atual e incluem categorias ativas sem movimento com valor zero.
- `atual` é o mês de referência; `anterior` é o mês anterior na série.
- `economia.diferenca = saldo_atual − saldo_anterior`; percentual = diferença / `abs(saldo_anterior)` × 100. Se a base for zero, percentual `null`.
- `variacaoDespesas` compara despesas do mês atual com o mesmo intervalo de dias do mês anterior. Percentual = diferença / total anterior × 100; base zero resulta `null`.

### Indicadores de `ResumoPeriodoHistorico.jsx`

Com `H` igual ao trecho final selecionado do histórico:

```text
receitas período = Σ H[i].receitas
despesas período = Σ H[i].despesas
resultado acumulado = receitas período − despesas período
meses positivos = contagem de H[i] onde saldo > 0
taxa de economia = resultado acumulado / receitas período × 100 (quando receitas > 0)
melhor mês = item de H com maior saldo
```

No PDF, a taxa do bloco mensal usa `atual.saldo / atual.totalReceitas × 100`; sem receitas imprime “Sem receitas”. Progresso exportado da meta é `atual / objetivo × 100`. O cartão de meta limita progresso a 100% e considera concluída se status indicar conclusão ou avanço alcançar 100%, exceto canceladas.

### Datas e recorrência

`dataMensal()` e `dataParcela()` calculam a partir da data original, não de ocorrência anterior. Assim o dia original é preservado nos meses longos e reduzido ao último dia nos curtos. `gerarRecorrencias()` processa regras mensais ativas até o fim do mês atual ou data final anterior. `ultima_geracao` é cursor; bloqueio e inserções compartilham transação para evitar cópias concorrentes. Cópias são pendentes. O serviço roda na inicialização, periodicamente e antes de consultas financeiras relevantes.

### Metas

- Saldo líquido = soma dos depósitos − soma das retiradas.
- O backend compara o saldo com `valor_objetivo`: atingido significa `concluida`, abaixo significa `em_andamento`, exceto canceladas.
- Só receita confirmada e não futura pode ser associada. Lançamento e depósito vinculado gravam na mesma transação.
- “Reta final” é subconjunto de metas em andamento com progresso estritamente acima de 75%; cada aba mostra até cinco itens por página.

## 6. API e endpoints

Rotas financeiras/de dados exigem `Authorization: Bearer <JWT>`. Rotas de autenticação e diagnóstico são públicas quando assim indicado.

| Método e rota | Ação |
|---|---|
| `GET /` | Diagnóstico da API |
| `POST /auth/cadastro` | Valida, cria usuário/configuração inicial e retorna token |
| `POST /auth/login` | Verifica senha bcrypt e retorna usuário/token |
| `GET /auth/sessao`, `POST /auth/logout` | Restaura identidade; o app encerra removendo token local |
| `POST /auth/recuperar-senha` | Cria código e envia e-mail |
| `POST /auth/validar-codigo` | Valida código temporário |
| `POST /auth/nova-senha` | Troca hash, consome código e retorna sessão |
| `GET /financeiro/resumo` | Indicadores, previsão, categorias e histórico de 12 meses |
| `GET/POST /financeiro/transacoes`, `PUT/DELETE /financeiro/transacoes/:id` | Consultar, criar, editar e apagar lançamentos |
| `PATCH /financeiro/transacoes/:id/confirmar` | Alterna Pendente/Confirmada; barra Cancelada e futura |
| `GET /financeiro/opcoes?tipo=...` | Categorias disponíveis e tipos de conta |
| `POST /financeiro/categorias` | Cria/reutiliza categoria própria |
| `GET /financeiro/anexos/:id` | Baixa arquivo apenas pelo titular |
| `GET/POST /metas`, `PUT/DELETE /metas/:id` | Lista, cria, edita e exclui meta |
| `GET/PUT /usuarios/me`, `PUT /usuarios/me/foto` | Lê/edita cadastro e foto |
| `GET/PUT /configuracoes` | Consulta/salva preferências e notificações |
| `GET /notificacoes`, `PATCH /notificacoes/:id/lida` | Lista e marca avisos lidos |
| `GET/POST /privacidade/solicitacoes` | Consulta/cria solicitação de direito do titular |

### Processos centrais do backend

- `aplicativo.ts` configura CORS, parsers/limites, rotas, 404 e tratador global de erros.
- `servidor.ts` verifica banco, inicia recorrências e abre HTTP na porta configurada.
- `autenticacao.ts`: `criarToken(idUsuario)` assina JWT com expiração configurada; `autenticar()` interpreta Bearer, valida token e anexa id ao pedido. Consultas de dados restringem o titular.
- `ErroApi` contém status e mensagem controlada; erros de upload, JSON, duplicidade MySQL e falhas inesperadas são convertidos em resposta coerente sem stack trace ao cliente.
- `criarTransacao()` valida corpo, conta/categoria/meta/status/parcelas/anexo, cria conta ativa se necessário, insere parcelas, recorrência, depósito de meta, anexo e notificação. Todas as gravações do banco são atômicas; rollback remove eventual arquivo já gravado.
- `atualizarTransacao()` bloqueia linha, valida titular e opções, sincroniza recorrência e depósito da meta, atualiza campos e inclui anexo sob transação.
- `confirmarTransacao()` bloqueia lançamento, valida titular/status/data e alterna estado.
- `excluirTransacao()` verifica titular, apaga movimentação ligada, remove transação e recalcula metas relacionadas; arquivos são removidos após commit.
- Recuperação: `hashCodigo()` calcula HMAC; `encontrarRecuperacaoValida()` só aceita código não utilizado dentro dos 15 minutos. O claro é enviado por SMTP e apenas hash fica no banco.
- Anexos: `validarAnexo()` lê assinatura real e SHA-256; `nomeAnexo()` normaliza o nome; `armazenarAnexo()` e `removerAnexo()` cuidam do disco. Upload de lançamento aceita PDF, PNG/JPEG até 10 MiB. Foto usa middleware distinto, JPG/PNG até 2 MiB; `fotoComoUri()` converte buffer em URI de dados.
- Validação utilitária inclui `normalizarEmail()`, `emailValido()`, `somenteNumeros()`, `cpfValido()`, `normalizarData()`, `dataNascimentoValida()` e `erroSenha()`.

## 7. Funções nomeadas do backend

| Arquivo | Funções/exportações relevantes |
|---|---|
| `config/configuracao.ts` | `obrigatoria()`, `origemWebAutorizada()` e objeto de configuração |
| `bancoDados/bancoDados.ts` | Pool MySQL `bancoDados` |
| `bancoDados/migrar.ts` | `migrar()` atualiza instalação sem recriá-la |
| `middlewares/autenticacao.ts` | `criarToken()`, `autenticar()` |
| `middlewares/erros.ts` | Classe `ErroApi` |
| `servicos/financeiro.ts` | `centavos()`, `diferencaMonetaria()`, `periodosMensais()`, `resumoFinanceiro()`, `lerResumo()` |
| `servicos/transacoes.ts` | `identificadorPositivo()`, `converterValorMonetario()`, `dataTransacaoValida()`, `dataParcela()`, `confirmarTransacao()`, `criarTransacao()`, `atualizarTransacao()`, `excluirTransacao()` |
| `servicos/recorrencias.ts` | `dataMensal()`, `gerarRecorrencias()` |
| `servicos/anexos.ts` | `validarAnexo()`, `nomeAnexo()`, `armazenarAnexo()`, `removerAnexo()`, middleware `upload` |
| `servicos/email.ts` | `enviarCodigoRecuperacao()` |
| `servicos/fotoPerfil.ts` | `receberFoto()`, `fotoComoUri()` |
| `rotas/autenticacao.rotas.ts` | Handlers de autenticação, `hashCodigo()`, `encontrarRecuperacaoValida()` |
| `rotas/dados.rotas.ts` | Handlers de resumo, transação, meta, preferências, notificação, perfil e privacidade |
| `rotas/opcoesFinanceiras.rotas.ts` | Handlers de opções, categoria e anexo |
| `servidor.ts`, `aplicativo.ts` | Inicialização `iniciar()` e composição Express |

Os handlers HTTP e callbacks visuais definidos inline não têm identificador de função próprio; estão cobertos pelo mapa de rotas e pelo papel de cada tela.

### Inventário de funções nomeadas do aplicativo

Este inventário complementa a tabela de serviços com os nomes declarados nas telas e componentes. Funções React de tela/componente montam a interface e coordenam estado/eventos; as observações indicam a regra específica além da renderização.

| Arquivo | Funções declaradas e responsabilidade |
|---|---|
| `tema/paletas.js`, `style/style.js` | `temaValido()` valida o nome do tema; `useEstilosApp()` seleciona o conjunto atual de estilos. |
| `contextos/ContextoSessao.jsx` | `ProvedorSessao()`, `restaurarSessao()`, `iniciarSessao()`, `encerrarSessao()`, `useSessao()`. |
| `contextos/ContextoTema.jsx` | `ler()`, `gravar()`, `ProvedorTema()`, `restaurar()`, `alterarTema()`, `useTema()`, `useEstilosTema()`. |
| `ganchos/useResumoFinanceiro.js` | `useResumoFinanceiro()` e callback `recarregar()`; obtêm e atualizam o resumo da API. |
| `ganchos/useOpcoesTransacao.js` | `useOpcoesTransacao()`, `carregar()`, `criarCategoria()`, `selecionarArquivo()`, `prepararEnvio()`. |
| `servicos/api.js` | `obterUrlApi()`, `requisicaoApi()`. |
| `servicos/financeiro.js` | `apiAutenticada()`, `formatarReais()`, `formatarData()`, `hoje()`. |
| `servicos/sessao.js` | `salvarToken()`, `obterToken()`, `removerToken()`. |
| `servicos/fluxoAutenticacao.js` | `salvarCadastroPendente()`, `obterCadastroPendente()`, `limparCadastroPendente()`, `salvarRecuperacaoPendente()`, `obterRecuperacaoPendente()`, `limparRecuperacaoPendente()`. |
| `servicos/validacoes.js` | `validarEmail()`, `validarDataNascimento()`, `erroSenha()`. |
| `servicos/mascarasEntrada.mjs` | `mascararDigitos()`, `mascararEmail()`, `mascararTelefone()`, `agruparMilhares()`, `mascararMoeda()`, `aplicarMascara()`. |
| `servicos/entradaData.mjs` | `formatarEntradaData()`, `dataParaIso()`. |
| `servicos/arquivos.js` | `baixarNoNavegador()`, `exportarCSV()`, callback `cell()`, `abrirAnexo()`. |
| `servicos/relatorio.js` | `escaparHtml()`, `exportarDashboard()`, callbacks locais `moeda()` e `tabela()`. |
| `app/_layout.jsx`, `app/index.jsx`, `app/+html.jsx` | `Rotas()`, `LayoutPrincipal()`, `Inicio()`, `DocumentoHtml()` organizam providers, proteção/redirecionamento de rotas e documento web. |
| `app/auth/boasVindas.jsx`, `cadastro.jsx`, `criarSenha.jsx`, `login.jsx` | `BoasVindas()`, `criarConta()`, `Cadastro()`, `continuar()`, `CriarSenha()`, `Login()`, `entrar()`, `recuperarSenha()`; coordenam etapas e sessão de cadastro/login. |
| `app/auth/recuperarSenha.jsx`, `novaSenha.jsx`, `alterarSenha.jsx`, `FormularioNovaSenha.jsx` | `RecuperarSenha()`, `enviarCodigo()`, `verificarCodigo()`, `NovaSenha()`, `AlterarSenha()`, `FormularioNovaSenha()`, `alterarSenha()`; enviam/verificam código e atualizam credencial. |
| `app/receita/novaReceita.jsx` | `NovaReceita()`, `carregarMetas()`, `alterarEnvioParaMeta()`, `salvar()`; receita e vínculo opcional com meta. |
| `app/despesa/novaDespesa.jsx` | `NovaDespesa()`, `salvar()`; captura e grava despesa. |
| `app/(tabs)/inicial.jsx` | `obterSaudacao()`, `CartaoResumo()`, `Inicial()`, `valorFormatado()`; exibe saldo ou oculta valores e carrega resumo. |
| `app/(tabs)/painel.jsx` | `rotuloMes()`, `formatarValorEixo()`, `obterMaximoGrafico()`, `GraficoReceitasDespesas()`, `Painel()`, `exportar()`; apresenta série, escolhe intervalo visível e gera exportação. |
| `componentes/ResumoPeriodoHistorico.jsx` | `ResumoPeriodoHistorico()`; soma receita/despesa do recorte, resultado, meses positivos, taxa e melhor mês. |
| `componentes/VisaoFinanceira.jsx` | `obterCorPorPercentual()`, `obterSituacaoPorPercentual()`, `Cartao()`, `VisaoFinanceira()`, `carregarLimite()`, `abrirModalLimite()`, `fecharModalLimite()`, `salvarLimite()`; interpreta faixa/estado de indicadores e mantém limite de gasto. |
| `app/(tabs)/fluxoFinanceiro.jsx` | `periodoRapido()`, `OpcoesFiltro()`, `FluxoFinanceiro()`, `confirmar()`, `carregarOpcoesEdicaoPara()`, `abrirDetalhes()`, `fecharDetalhes()`, `carregarMetasEdicao()`, `alterarEnvioParaMetaEdicao()`, `selecionarArquivoEdicao()`, `prepararAtualizacaoEdicao()`, `salvarEdicao()`, `excluirLancamento()`, `criarCategoriaEdicao()`, `abrirFiltros()`, `mudarPagina()`, `aplicarFiltros()`, `selecionarCategoria()`, `selecionarTodasCategorias()`, `limparFiltros()`, `nomeMes()`, `moedaParaNumero()`, `capitalizarPrimeiraLetra()`, `visualizarAnexo()`, `situacaoExibida()`, `coresSituacao()`. Implementam filtros combinados, paginação, edição e exclusão no modal de detalhes, formatação e apresentação de status. |
| `app/(tabs)/metas.jsx` | `valorParaInput()`, `moedaParaNumero()`, `progresso()`, `concluida()`, `Metas()`, `limparFormulario()`, `fecharModal()`, `abrirNovaMeta()`, `abrirEdicao()`, `salvarMeta()`, `excluirMeta()`, `mudarPagina()`, `renderizarItem()`. |
| `app/(tabs)/configuracoes.jsx` | `Configuracoes()`, `alterarNotificacoes()`, `exportar()`, `solicitarExclusao()`, `item()`; atualiza preferência, exporta CSV e registra pedido de privacidade. |
| `app/(tabs)/notificacoes.jsx` | `Notificacoes()`, `marcarComoLida()`; recarrega no foco e persiste leitura. |
| `app/(tabs)/perfil.jsx` | `Perfil()`, `alterarFoto()`, `sair()`; atualiza avatar e encerra sessão. |
| `app/menus/meuCadastro.jsx` | `MeuCadastro()`, `salvarCadastro()`; consulta/atualiza os dados pessoais. |
| `app/(tabs)/categoria.jsx` | `CategoriasDoTipo()`, `Categorias()`; consulta e apresenta categorias por natureza. |
| `componentes/AbasLista.jsx`, `Paginacao.jsx`, `AvatarPerfil.jsx`, `CartaoPainel.jsx` | Componentes `AbasLista()`, `Paginacao()`, `AvatarPerfil()`, `CartaoPainel()` apresentam controles compartilhados. |
| `componentes/BarraNavegacao.jsx`, `CabecalhoTela.jsx` | `BotaoAbaAnimado()`, `aoPressionar()`, `aoSoltar()`, `MenuExpandido()`, `BarraNavegacao()`, `irPara()`, `aoPressionarAba()`, `CabecalhoTela()`, `voltar()`. |
| `componentes/Calendario.jsx`, `CampoData.jsx` | `Calendario()`, `navegar()`, `CampoData()`, `lidarAlteracao()`, `aoSelecionarData()`. |
| `componentes/LayoutFormulario.jsx` | `AreaTeclado()`, `RolagemFormulario()`, `revelar()`, `atualizar()`, `ocultar()`, `CampoFormulario()`. |
| `componentes/OpcoesTransacao.jsx` | `SeletorOpcao()`, `SeletoresTransacao()`, `salvarCategoria()`, `AnexoTransacao()`. |
| `componentes/ModalAviso.jsx`, `TelaAnimada.jsx`, `GraficoMedido.jsx`, `AnelProgresso.jsx` | Componentes `ModalAviso()`, `TelaAnimada()`, `CartaoAnimado()`, `GraficoMedido()`, `AnelProgresso()` cuidam de interação visual, animações, dimensionamento/gráfico e progresso. |
| `componentes/geometriaTeclado.mjs` | `sobreposicaoTeclado()`, `deslocamentoCampoFocado()`. |
| `menus/centralAjuda.jsx`, `menus/sobreApp.jsx` | `CentralAjuda()`, `SobreApp()` renderizam páginas informativas. |

O inventário nomeia funções declaradas. Expressões anônimas de JSX, callbacks passados diretamente a `map`, `filter`, eventos e `useEffect`, e funções internas pequenas de SQL não têm nomes estáveis; seu comportamento está descrito junto ao módulo que as contém.

## 8. Banco de dados

`bancoDados/estrutura.sql` cria `nexus_finance` em `utf8mb4` com InnoDB, FKs e dados de referência. O arquivo começa com `DROP DATABASE`; é apenas para instalação vazia. Para bancos com dados, usar `backend/src/bancoDados/migrar.ts`.

| Tabela | Conteúdo |
|---|---|
| `usuarios` | Identidade, e-mail único, hash da senha, perfil e foto binária |
| `recuperacoes_senha` | HMAC único, usuário, validade e consumo |
| `enderecos` | Endereço opcional do usuário |
| `configuracoes` | Tema, notificações, limite geral e moeda |
| `tipos_conta` | Conta corrente, poupança, carteira e investimento |
| `contas` | Contas do titular, tipo e saldo inicial |
| `tipos_transacao` | Receita/Despesa |
| `categorias` | Categorias globais ou próprias, classificadas por tipo |
| `status_transacao` | Pendente, Confirmada e Cancelada |
| `transacoes` | Valor, descrição, data, status, conta, categoria, tipo e parcelas; valor > 0 |
| `anexos_transacao` | Nome, caminho, tipo, tamanho e SHA-256; cascata da transação |
| `solicitacoes_privacidade` | Tipo, estado, justificativa/resposta e datas |
| `recorrencias` | Regra mensal, origem, intervalo e cursor de geração |
| `metas` | Objetivo, período e estado |
| `movimentacoes_metas` | Depósitos/retiradas, valores e vínculo opcional com transação |
| `tipos_notificacao` | Financeira, Meta, Sistema e Lembrete |
| `notificacoes` | Título, descrição, leitura e titular |

Índices explícitos em transações cobrem titular, conta, categoria, data e titular+data. Chaves estrangeiras preservam integridade usando cascade onde dependentes acompanham o pai e restrict onde a exclusão pode comprometer histórico. Categorias, tipos e status padrões são inseridos pelo schema.

`seed_teste_completo_usuario_1.sql` e `seed_financeiro_jan2025_dez2026_usuario_1.sql` populam dados de teste, não são necessários para a inicialização normal.

## 9. Bibliotecas e dependências

### Aplicativo

| Pacote | Uso no projeto |
|---|---|
| `expo`, `expo-router` | Runtime, integração de plataforma e navegação baseada em arquivos |
| `react`, `react-dom`, `react-native`, `react-native-web` | Interface e renderização web/nativa |
| `@react-navigation/native` | Infraestrutura de navegação usada pelo Router |
| `@expo/vector-icons` | Ícones |
| `expo-constants`, `expo-linking` | Configuração runtime e deep links |
| `expo-secure-store` | Token/preferência no armazenamento protegido nativo |
| `expo-document-picker`, `expo-file-system`, `expo-sharing` | Seleção, leitura, salvamento e compartilhamento de arquivos |
| `expo-print` | Impressão/PDF |
| `expo-image`, `expo-font`, `expo-splash-screen`, `expo-status-bar`, `expo-system-ui` | Imagem, fontes, inicialização e integração visual do sistema |
| `expo-haptics`, `expo-linear-gradient` | Resposta tátil e gradientes |
| `@react-native-community/datetimepicker` | Seletor nativo de data |
| `react-native-chart-kit`, `react-native-svg` | Gráficos e desenho SVG |
| `react-native-circular-progress` | Progresso circular |
| `react-native-gesture-handler`, `react-native-reanimated`, `react-native-worklets` | Gestos e animações |
| `react-native-safe-area-context`, `react-native-screens` | Área segura e telas nativas |
| Desenvolvimento: `typescript`, `eslint`, `eslint-config-expo`, `@types/react` | Tipos, lint e configuração de qualidade |

### API

| Pacote | Uso |
|---|---|
| `express` | Servidor e roteamento HTTP |
| `mysql2` | Pool e consultas MySQL com promises |
| `bcryptjs` | Hash e verificação de senha |
| `jsonwebtoken` | Assinatura/validação de JWT |
| `multer` | Recebimento de arquivos multipart |
| `nodemailer` | Envio de código por SMTP |
| `cors` | Política de origem web |
| `dotenv` | Leitura de variáveis `.env` |
| Desenvolvimento: `typescript`, `tsx`, `@types/*` | Compilação/execução TypeScript e tipos das bibliotecas |

### Scripts

- App: `npm start`, `npm run android`, `npm run ios`, `npm run web`; `npm run build` exporta web; `npm run lint` roda Expo lint. Aliases: `iniciar`, `navegador`, `compilar`, `verificar`.
- API: `npm run dev`/`desenvolver` roda TS com reinicialização; `npm run build`/`compilar` compila; `npm start`/`iniciar` roda `dist`; `npm run migrate`/`migrar` migra schema.

## 10. Configuração e segurança

Backend usa `.env`: conexão (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, opcional `DB_SSL`), `PORT`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `RECOVERY_TOKEN_SECRET`, `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASSWORD`, `EMAIL_FROM`, `APP_ORIGINS` e `UPLOAD_DIR`. Em produção o código exige segredos com pelo menos 32 caracteres e origens explícitas. `EXPO_PUBLIC_API_URL` configura URL do app; sem ela, o cliente escolhe localhost web, host Expo ou endereço do emulador Android. Dispositivo físico precisa do IP local do computador.

Senhas ficam como hash e não são devolvidas em resposta. Consultas usam parâmetros e restringem o id autenticado. Anexos validam assinatura, tamanho e SHA-256; a rota confere propriedade. Fotos ficam binárias no banco. O JWT é guardado em SecureStore nativo e localStorage web. CORS permite origens configuradas e, fora de produção, loopback local. Erros inesperados são registrados no servidor, com resposta genérica ao cliente.

Solicitar direito de privacidade grava um pedido para análise; a solicitação não exporta/apaga automaticamente os dados.

## 11. Divergências e pontos de atenção encontrados

Inspeção estática do código; este guia não executou testes nem acessou banco ativo. Divergências concretas com documentos antigos:

1. **Reserva de metas:** `servicos/financeiro.ts` define atualmente `saldoReservadoMetas = 0` e `saldoDisponivel = saldoTotal`. Documentos anteriores descrevem reserva líquida subtraída do disponível. Este guia registra o código.
2. **Histórico:** implementação gera 12 meses, não seis como trechos anteriores descrevem.
3. **Estado de meta ao excluir transação:** `excluirTransacao()` usa `'em andamento'` (com espaço) no ramo abaixo do objetivo; o enum SQL espera `em_andamento`. Esse ramo pode falhar ao excluir depósito que faça meta cair abaixo do objetivo e deve ser corrigido/verificado.
4. **Estilos:** preferência anterior por objetos declarativos foi aplicada a vários arquivos, mas `ResumoPeriodoHistorico.jsx` ainda usa `StyleSheet.create()` localmente. A padronização não está integral.
5. **Migração:** schema e migration têm finalidades diferentes; `estrutura.sql` apaga o banco existente. Usar migration em instalação com dados.

Os pontos acima são achados da leitura e não foram modificados na criação deste documento.

## 12. Mapa para investigar uma regra

| Assunto | Arquivos iniciais |
|---|---|
| Cadastro/login/sessão | `NexusFinance/src/app/auth/`, `contextos/ContextoSessao.jsx`, `backend/src/rotas/autenticacao.rotas.ts` |
| Saldo/painel | `backend/src/servicos/financeiro.ts`, `backend/src/rotas/dados.rotas.ts`, `NexusFinance/src/app/(tabs)/painel.jsx`, `componentes/VisaoFinanceira.jsx` |
| Lançamento | `NexusFinance/src/app/(tabs)/fluxoFinanceiro.jsx`, `backend/src/servicos/transacoes.ts`, rotas de dados |
| Recorrência/parcelas | `backend/src/servicos/recorrencias.ts`, `backend/src/servicos/transacoes.ts` |
| Metas | `NexusFinance/src/app/(tabs)/metas.jsx`, rotas de dados, `movimentacoes_metas` |
| Upload/foto | `backend/src/servicos/anexos.ts`, `fotoPerfil.ts`, rotas de opções/dados |
| Tema | `NexusFinance/src/contextos/ContextoTema.jsx`, `src/tema/paletas.js`, `src/style/style.js` |
| Exportação | `NexusFinance/src/servicos/arquivos.js`, `src/servicos/relatorio.js` |
| Persistência | `bancoDados/estrutura.sql`, `backend/src/bancoDados/` |
