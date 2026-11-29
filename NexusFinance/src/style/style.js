import { StyleSheet } from 'react-native';
import { useTema } from "../contextos/ContextoTema";
import { paletas } from '../tema/paletas';

  const gradientesEscuro = {
    brand: ['#6C5CE7', '#5145FF', '#1809e0'],
    brandSoft: [paletas.escuro.primariaSuave, paletas.escuro.superficieAlternativa],
    success: ['#2ED573', '#17A863'],
    danger: ['#FF6B6B', '#E23E3E'],
    navBar: [paletas.escuro.superficieAlternativa, paletas.escuro.fundoAlternativo],
    fab: ['#7C6CFF', '#4800FF'],
    header: [paletas.escuro.superficieAlternativa, paletas.escuro.fundo]
  };
  const raiosEscuro = {
    sm: 10,
    md: 16,
    lg: 24,
    xl: 28,
    pill: 999
  };
  const sombraEscuro = {
    soft: {
      shadowColor: paletas.escuro.sombraEscuro,
      shadowOffset: {
        width: 0,
        height: 6
      },
      shadowOpacity: 0.25,
      shadowRadius: 12,
      elevation: 6
    },
    glowPrimary: {
      shadowColor: paletas.escuro.sombraEscuro,
      shadowOffset: {
        width: 0,
        height: 4
      },
      shadowOpacity: 0.55,
      shadowRadius: 14,
      elevation: 10
    }
  };

  // barraNavegacao
  const estilosBarraNavegacaoEscuro = StyleSheet.create({
    // Menu expandido e navegação
    botaoFlutuantePressionavel: {
      alignItems: 'center',
      justifyContent: 'center',
      flex: 1
    },
    botaoFlutuante: {
      width: 70,
      height: 70,
      borderRadius: 35,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: -30,
      backgroundColor: paletas.escuro.primaria,
      borderWidth: 4,
      borderColor: paletas.escuro.fundoAlternativo,
      ...sombraEscuro.soft
    },
    abaPressionavel: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 58
    },
    abaAnimadoConteudo: {
      alignItems: 'center'
    },
    abaCapsula: {
      paddingHorizontal: 14,
      paddingVertical: 4,
      borderRadius: raiosEscuro.pill
    },
    abaTexto: {
      fontSize: 10,
      marginTop: 3,
      textAlign: 'center'
    },
    ativoPonto: {
      width: 4,
      height: 4,
      borderRadius: 2,
      backgroundColor: paletas.escuro.primaria,
      marginTop: 3
    },
    expandidoMenu: {
      position: 'absolute',
      bottom: 92,
      width: '94%',
      maxWidth: 420,
      alignSelf: 'center',
      paddingHorizontal: 8,
      backgroundColor: paletas.escuro.superficieAlternativa,
      borderRadius: raiosEscuro.lg,
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-around',
      zIndex: 9,
      borderWidth: 1,
      borderColor: paletas.escuro.borda,
      ...sombraEscuro.soft
    },
    expandidoMenuItem: {
      alignItems: 'center',
      justifyContent: 'center',
      width: '22%',
      paddingVertical: 10,
      marginVertical: 4,
      borderRadius: raiosEscuro.md
    },
    expandidoMenuIcone: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: paletas.escuro.primariaSuave,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 6
    },
    expandidoMenuRotulo: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 11,
      fontWeight: '600',
      textAlign: 'center'
    },
    atualSobreposicao: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: paletas.escuro.sobreposicao,
      zIndex: 8
    },
    atualAbaBarra: {
      position: 'absolute',
      bottom: 8,
      alignSelf: 'center',
      width: '94%',
      maxWidth: 420,
      zIndex: 10,
      flexDirection: 'row',
      minHeight: 76,
      paddingVertical: 6,
      borderRadius: raiosEscuro.xl,
      borderWidth: 1,
      borderColor: paletas.escuro.borda,
      paddingHorizontal: 6,
      alignItems: 'center',
      backgroundColor: paletas.escuro.fundoAlternativo,
      ...sombraEscuro.soft
    }
  });

  // boasVindas
  const estilosBoasVindasEscuro = StyleSheet.create({
    tela: {
      flex: 1,
      backgroundColor: paletas.escuro.fundo,
      justifyContent: 'center',
      alignItems: 'stretch',
      paddingHorizontal: 24
    },
    ilustracao: {
      alignSelf: 'center',
      width: 200,
      height: 180,
      marginBottom: 60
    },
    cartao: {
      width: '100%',
      backgroundColor: paletas.escuro.superficieSuave,
      borderRadius: 20,
      alignItems: 'center'
    },
    titulo: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 22,
      fontWeight: '600',
      marginTop: 10,
      textAlign: 'center'
    },
    subtitulo: {
      color: paletas.escuro.textoSecundario,
      fontSize: 14,
      textAlign: 'center',
      marginBottom: 20,
      paddingLeft: 20,
      paddingRight: 20
    },
    botao: {
      width: '90%',
      minHeight: 48,
      backgroundColor: paletas.escuro.primaria,
      borderRadius: 10,
      paddingLeft: 24,
      paddingBottom: 20,
      paddingTop: 20,
      paddingRight: 24,
      marginTop: 20,
      alignItems: 'center'
    },
    textoBotao: {
      color: paletas.escuro.sobrePrimaria,
      fontSize: 15,
      fontWeight: 'bold'
    },
    link: {
      color: paletas.escuro.textoSecundario,
      fontSize: 14,
      marginTop: 10,
      marginBottom: 15,
      textAlign: 'center'
    }
  });

  // cadastro
  const estilosCadastroEscuro = StyleSheet.create({
    recipiente: {
      flex: 1,
      marginTop: "20%",
      backgroundColor: paletas.escuro.fundo,
      justifyContent: 'center',
      paddingHorizontal: 24
    },
    campo: {
      width: '100%',
      minHeight: 52,
      backgroundColor: paletas.escuro.superficie,
      color: paletas.escuro.textoPrincipal,
      fontSize: 16,
      borderRadius: 12,
      paddingHorizontal: 16,
      marginBottom: 18
    },
    botao: {
      backgroundColor: paletas.escuro.primaria,
      borderRadius: 10,
      padding: 14,
      marginTop: 20,
      alignItems: 'center'
    },
    botaoTexto: {
      color: paletas.escuro.sobrePrimaria,
      fontSize: 15,
      fontWeight: 'bold'
    },
    erro: {
      color: paletas.escuro.perigo,
      fontSize: 13,
      marginTop: 4
    }
  });

  // centralAjuda
  const estilosCentralAjudaEscuro = StyleSheet.create({
    recipiente: {
      flex: 1,
      maxWidth: '100%',
      backgroundColor: paletas.escuro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },
    cartao: {
      backgroundColor: paletas.escuro.superficieAlternativa,
      marginHorizontal: 18,
      marginTop: 20,
      marginBottom: 20,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: paletas.escuro.borda,
      paddingVertical: 12,
      overflow: 'hidden',
      maxWidth: '100%'
    },
    cartaoTitulo: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 20,
      fontWeight: 'bold',
      marginHorizontal: 18,
      marginTop: 18,
      marginBottom: 12
    },
    itemMenu: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 18,
      paddingVertical: 18,
      flexWrap: 'wrap',
      maxWidth: '100%'
    },
    itemEsquerda: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center',
      flexShrink: 1
    },
    itemTexto: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 16,
      marginLeft: 15,
      flexShrink: 1,
      maxWidth: '100%'
    },
    divisor: {
      height: 1,
      backgroundColor: paletas.escuro.divisor,
      marginHorizontal: 18
    },
    cartaoInformacoes: {
      backgroundColor: paletas.escuro.superficie,
      marginHorizontal: 18,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: paletas.escuro.borda,
      padding: 18,
      marginBottom: 20
    },
    cartaoInformacoesTitulo: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 10
    },
    cartaoInformacoesTexto: {
      color: paletas.escuro.textoSecundario,
      fontSize: 15,
      lineHeight: 22
    },
    contatoBotao: {
      backgroundColor: paletas.escuro.primaria,
      marginHorizontal: 18,
      height: 56,
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'row'
    },
    contatoTexto: {
      color: paletas.escuro.sobrePrimaria,
      fontSize: 17,
      fontWeight: 'bold',
      marginLeft: 10
    }
  });

  // configuracoes
  const estilosConfiguracoesEscuro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.escuro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },
    cartao: {
      backgroundColor: paletas.escuro.superficie,
      marginHorizontal: 18,
      marginTop: 18,
      borderRadius: 22,
      borderWidth: 2,
      borderColor: paletas.escuro.borda,
      paddingVertical: 5,
      overflow: 'hidden'
    },
    cartaoTitulo: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 20,
      fontWeight: 'bold',
      marginHorizontal: 18,
      marginTop: 18,
      marginBottom: 12
    },
    item: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 18,
      paddingVertical: 18
    },
    itemEsquerda: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center'
    },
    itemTexto: {
      flexShrink: 1,
      color: paletas.escuro.textoPrincipal,
      fontSize: 17,
      marginLeft: 15,
      fontWeight: '500'
    },
    divisor: {
      height: 1,
      backgroundColor: paletas.escuro.divisor
    }
  });

  // criarSenha
  const estilosCriarSenhaEscuro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.escuro.fundo,
      justifyContent: 'center',
      paddingHorizontal: 24
    },
    conteudo: {
      width: '100%',
      alignItems: 'center'
    },
    rotulo: {
      width: '100%',
      color: paletas.escuro.textoPrincipal,
      fontSize: 15,
      marginTop: 11,
      fontWeight: '600'
    },
    campo: {
      width: '100%',
      minHeight: 55,
      backgroundColor: paletas.escuro.superficie,
      borderRadius: 12,
      paddingHorizontal: 15,
      fontSize: 16,
      color: paletas.escuro.textoPrincipal,
      marginTop: 15
    },
    botao: {
      width: '100%',
      height: 45,
      backgroundColor: paletas.escuro.primaria,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 10
    },
    botaoTexto: {
      color: paletas.escuro.sobrePrimaria,
      fontSize: 15,
      fontWeight: 'bold'
    },
    erro: {
      color: paletas.escuro.perigo,
      fontSize: 13,
      marginTop: 8
    }
  });

  // dashboard
  const estilosPainelEscuro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.escuro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },

  });

  // fluxoFinanceiro
  const estilosFluxoFinanceiroEscuro = StyleSheet.create({
    recipiente: {
      backgroundColor: paletas.escuro.fundo,
      alignItems: 'stretch',
      flex: 1,
    },
    filtroRecipiente: {
      flexDirection: 'row',
      backgroundColor: paletas.escuro.superficie,
      borderRadius: 30,
      padding: 3,
      marginTop: 10,
      marginHorizontal: 20,
      borderWidth: 1,
      borderColor: paletas.escuro.borda
    },
    botaoFiltro: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 25,
      alignItems: 'center'
    },
    botaoAtivo: {
      backgroundColor: paletas.escuro.primaria
    },
    textoABA: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 14,
      fontWeight: '600'
    },
    textoFiltro: {
      alignSelf: 'flex-end',
      color: paletas.escuro.textoPrincipal,
      fontSize: 14,
      backgroundColor: "#251eae",
      paddingHorizontal: 15,
      paddingVertical: 8,
      borderRadius: 20,
      marginBottom: 15,
    },
    textoAtivo: {
      color: paletas.escuro.sobrePrimaria,
      fontWeight: 'bold'
    },
    dados: {
      marginTop: 20,
      backgroundColor: paletas.escuro.superficie,
      borderRadius: 18,
      padding: 16,
      marginHorizontal: 20,
      marginBottom: 20
    },
    dadosTitulo: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 24,
      fontWeight: '700',
      marginBottom: 16
    },
    dadosTexto: {
      color: "#ffffff",
      fontSize: 14,
      marginTop: 12
    },
    transacaoItem: {
      flexWrap: 'nowrap',
      gap: 6,
      justifyContent: 'flex-start',
      alignItems: 'stretch',
      paddingVertical: 10,
      paddingHorizontal: 12,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: paletas.escuro.borda,
      borderRadius: 14,
      backgroundColor: paletas.escuro.superficieElevada,
    },
    transacaoDescricao: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 16,
      fontWeight: '600'
    },
    transacaoCategoria: {
      color: paletas.escuro.textoSecundario,
      fontSize: 12,
      marginTop: 4
    },
    transacaoConta: {
      color: paletas.escuro.textoSecundario,
      fontSize: 12,
      marginTop: -2
    },
    transacaoDireita: {
      flexShrink: 0,
      width: "100",
      alignItems: 'flex-end'
    },
    transacaoValor: {
      fontSize: 15,
      fontWeight: '700'
    },
    receita: {
      color: paletas.escuro.sucesso
    },
    despesa: {
      color: paletas.escuro.perigo
    },
    transacaoData: {
      color: paletas.escuro.textoSecundario,
      fontSize: 12,
      marginTop: 4
    }
  });

  // inicio
  const estilosInicioEscuro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.escuro.fundo
    },
    // Cabeçalho com gradiente
    cabecalho: {
      paddingTop: 18,
      paddingBottom: 26,
      paddingHorizontal: 16,
      borderBottomLeftRadius: raiosEscuro.xl,
      borderBottomRightRadius: raiosEscuro.xl
    },
    perfilContaine: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 4,
      marginRight: 12,
      minWidth: 0
    },
    perfilCirculo: {
      width: 70,
      height: 70,
      borderRadius: 35,
      borderWidth: 2.5,
      borderColor: paletas.escuro.primaria,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: paletas.escuro.superficieAlternativa
    },
    perfilInformacoes: {
      marginLeft: 16,
      flexShrink: 1,
      minWidth: 0
    },
    saudacaoRotulo: {
      color: paletas.escuro.textoSuave,
      fontSize: 13,
      fontWeight: '500'
    },
    nome: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 21,
      fontWeight: 'bold',
      marginTop: 1
    },
    sinoBotao: {
      width: 44,
      height: 44,
      flexShrink: 0,
      borderRadius: 22,
      backgroundColor: paletas.escuro.superficieAlternativa,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: paletas.escuro.borda
    },
    // Saldo
    saldoRecipiente: {
      marginTop: 20,
      padding: 20,
      borderRadius: raiosEscuro.xl,
      minHeight: 140,
      ...sombraEscuro.glowPrimary
    },
    saldoSuperiorLinha: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    tituloSaldo: {
      fontSize: 15,
      fontWeight: '600',
      color: paletas.escuro.sobrePrimaria
    },
    valor: {
      marginTop: 10,
      fontSize: 36,
      fontWeight: 'bold',
      color: paletas.escuro.sobrePrimaria
    },
    saldoRodapeLinha: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 14
    },
    saldoRodapeTexto: {
      flexShrink: 1,
      color: paletas.escuro.sobrePrimaria,
      fontSize: 12,
      marginLeft: 6
    },
    // Conteúdo
    conteudo: {
      paddingHorizontal: 16
    },
    titulo: {
      fontSize: 25,
      marginTop: -10,
      fontWeight: '700',
      color: paletas.escuro.textoPrincipal
    },
    cartao: {
      backgroundColor: paletas.escuro.superficie,
      padding: 16,
      borderRadius: raiosEscuro.lg,
      marginRight: 12,
      width: 160,
      minHeight: 150,
      borderWidth: 1,
      borderColor: paletas.escuro.borda,
      justifyContent: 'flex-start'
    },
    cartaoIconeSelo: {
      width: 42,
      height: 42,
      borderRadius: 21,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10
    },
    cartaoTitulo: {
      fontSize: 15.1,
      fontWeight: '600',
      color: paletas.escuro.textoSecundario
    },
    cartaoValor: {
      marginTop: 4,
      fontSize: 18,
      fontWeight: 'bold',
      color: paletas.escuro.textoPrincipal
    },
    cartaoComparacao: {
      fontSize: 11,
      marginTop: 4,
      fontWeight: '600'
    },
    // Distribuição de renda
  });

  // layout


  // login
  const estilosLoginEscuro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.escuro.fundo,
      justifyContent: 'center',
      paddingHorizontal: 24
    },
    rotulo: {
      color: paletas.escuro.textoSecundario,
      fontSize: 14,
      marginTop: 12,
      marginBottom: 4
    },
    campo: {
      backgroundColor: paletas.escuro.superficie,
      borderRadius: 10,
      padding: 12,
      color: paletas.escuro.textoPrincipal,
      fontSize: 15
    },
    botao: {
      backgroundColor: paletas.escuro.primaria,
      borderRadius: 10,
      padding: 14,
      marginTop: 20,
      alignItems: 'center'
    },
    textoBotao: {
      color: paletas.escuro.sobrePrimaria,
      fontSize: 15,
      fontWeight: 'bold'
    },
    link: {
      color: paletas.escuro.textoSecundario,
      fontSize: 14,
      marginTop: 16,
      textAlign: 'center'
    },
    link2: {
      color: paletas.escuro.textoLink,
      fontSize: 12,
      marginTop: 16,
      textAlign: 'left'
    },
    erro: {
      color: paletas.escuro.perigo,
      fontSize: 13,
      marginTop: 8
    }
  });

  // metas
  const estilosMetasEscuro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.escuro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },
    cartao: {
      backgroundColor: paletas.escuro.superficieSuave,
      borderRadius: 20,
      padding: 18,
      marginHorizontal: '5%',
      marginBottom: 18
    },
    cartaoCabecalho: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 15
    },
    cartaoConcluida: {
      borderWidth: 1,
      borderColor: paletas.escuro.sucesso
    },
    acoesCartao: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6
    },
    botaoAcao: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: paletas.escuro.superficieElevada,
      justifyContent: 'center',
      alignItems: 'center'
    },
    nomeMeta: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 20,
      fontWeight: 'bold',
      marginLeft: 12,
      flex: 1
    },
    progressoFundo: {
      width: '100%',
      height: 10,
      backgroundColor: paletas.escuro.superficieElevada,
      borderRadius: 50,
      overflow: 'hidden'
    },
    progressoFill: {
      height: '100%',
      backgroundColor: paletas.escuro.primaria,
      borderRadius: 50
    },
    progressoFillConcluida: {
      backgroundColor: paletas.escuro.sucesso
    },
    concluidaSelo: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingVertical: 7,
      paddingHorizontal: 10,
      borderRadius: 12,
      backgroundColor: paletas.escuro.superficieElevada,
      marginBottom: 12
    },
    concluidaTexto: {
      color: paletas.escuro.sucesso,
      fontSize: 14,
      fontWeight: 'bold'
    },
    informacoesLinha: {
      flexWrap: 'wrap',
      gap: 8,
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 12
    },
    valor: {
      color: paletas.escuro.textoSecundario,
      fontSize: 15
    },
    statusMeta: {
      color: paletas.escuro.textoSecundario,
      fontSize: 14,
      marginTop: 8
    },
    statusConcluida: {
      color: paletas.escuro.sucesso,
      fontWeight: 'bold'
    },
    porcentagem: {
      color: paletas.escuro.textoLink,
      fontWeight: 'bold',
      fontSize: 20,
      marginTop: 12,
      textAlign: 'right'
    },
    porcentagemConcluida: {
      color: paletas.escuro.sucesso
    },
    botaoAdicionar: {
      position: 'absolute',
      bottom: 95,
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: paletas.escuro.primaria,
      paddingHorizontal: 16,
      minHeight: 50,
      borderRadius: 14,
      elevation: 10
    },
    botaoTexto: {
      color: paletas.escuro.sobrePrimaria,
      fontSize: 16,
      fontWeight: '700',
      marginLeft: 8
    },
    modalFundo: {
      flexGrow: 1,
      backgroundColor: paletas.escuro.sobreposicao,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 25
    },
    modal: {
      maxWidth: 380,
      width: '100%',
      backgroundColor: paletas.escuro.superficieSuave,
      borderRadius: 18,
      padding: 20
    },
    modalFundoExcluir: {
      flex: 1,
      backgroundColor: paletas.escuro.sobreposicao,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 25
    },
    modalExcluir: {
      maxWidth: 380,
      width: '100%',
      backgroundColor: paletas.escuro.superficieSuave,
      borderRadius: 18,
      padding: 20,
      alignItems: 'center'
    },
    iconeExcluir: {
      width: 58,
      height: 58,
      borderRadius: 29,
      backgroundColor: paletas.escuro.superficieElevada,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 12
    },
    textoConfirmacao: {
      color: paletas.escuro.textoSecundario,
      fontSize: 15,
      lineHeight: 22,
      textAlign: 'center',
      marginBottom: 8
    },
    modalTitulo: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 21,
      fontWeight: 'bold',
      marginBottom: 16,
      textAlign: 'center'
    },
    campo: {
      width: '100%',
      minHeight: 55,
      backgroundColor: paletas.escuro.campo,
      borderRadius: 14,
      paddingHorizontal: 15,
      color: paletas.escuro.textoPrincipal,
      fontSize: 16,
      marginBottom: 15
    },
    modalBotoes: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 10,
      marginTop: 10
    },
    cancelar: {
      width: '47%',
      minHeight: 50,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: paletas.escuro.borda,
      justifyContent: 'center',
      alignItems: 'center'
    },
    cancelarTexto: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 16,
      fontWeight: '700'
    },
    salvar: {
      width: '47%',
      minHeight: 50,
      paddingVertical: 12,
      paddingHorizontal: 16,
      backgroundColor: paletas.escuro.primaria,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center'
    },
    salvarTexto: {
      color: paletas.escuro.sobrePrimaria,
      fontSize: 16,
      fontWeight: '700'
    },
    sair: {
      width: '47%',
      minHeight: 50,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 14,
      backgroundColor: paletas.escuro.primaria,
      justifyContent: 'center',
      alignItems: 'center'
    },
    sairTexto: {
      color: paletas.escuro.sobrePrimaria,
      fontSize: 16,
      fontWeight: '700'
    }
  });

  // meuCadastro
  const estilosMeuCadastroEscuro = StyleSheet.create({
    salvarBotaoDesabilitado: {
      opacity: 0.6
    },
    recipiente: {
      flex: 1,
      backgroundColor: paletas.escuro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },
    cartao: {
      marginTop: 20,
      backgroundColor: paletas.escuro.superficie,
      marginHorizontal: 18,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: paletas.escuro.borda,
      padding: 18
    },
    perfilLinha: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20
    },
    perfilCirculo: {
      width: 68,
      height: 68,
      borderRadius: 34,
      borderWidth: 2,
      borderColor: paletas.escuro.primaria,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 16,
      backgroundColor: paletas.escuro.superficieAlternativa
    },
    perfilInformacoes: {
      flex: 1
    },
    perfilNome: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 20,
      fontWeight: 'bold'
    },
    perfilEmail: {
      color: paletas.escuro.textoSecundario,
      fontSize: 14,
      marginTop: 4
    },
    perfilSubtitulo: {
      color: paletas.escuro.textoSecundario,
      fontSize: 14,
      lineHeight: 20
    },
    cartaoTitulo: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 20,
      fontWeight: 'bold',
      marginBottom: 18
    },
    campo: {
      width: '100%',
      minHeight: 55,
      backgroundColor: paletas.escuro.campo,
      color: paletas.escuro.textoPrincipal,
      fontSize: 16,
      borderRadius: 14,
      paddingHorizontal: 16,
      marginBottom: 15,
      borderWidth: 1,
      borderColor: paletas.escuro.borda
    },
    itemBotao: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 16,
      paddingHorizontal: 12,
      backgroundColor: paletas.escuro.campo,
      borderRadius: 14
    },
    itemEsquerda: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center'
    },
    itemTexto: {
      flexShrink: 1,
      color: paletas.escuro.textoPrincipal,
      fontSize: 16,
      marginLeft: 14
    },
    salvarBotao: {
      backgroundColor: paletas.escuro.primaria,
      paddingVertical: 12,
      paddingHorizontal: 16,
      minHeight: 50,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center'
    },
    salvarBotaoTexto: {
      color: paletas.escuro.sobrePrimaria,
      fontWeight: '700',
      fontSize: 16
    }
  });

  // notificacoes
  const estilosNotificacoesEscuro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.escuro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },
    secundarioTitulo: {
      color: paletas.escuro.textoSecundario,
      fontSize: 16,
      marginHorizontal: 20,
      marginTop: 20,
      marginBottom: 15
    },
    cartao: {
      backgroundColor: paletas.escuro.superficie,
      marginHorizontal: 18,
      marginBottom: 15,
      borderRadius: 20,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: paletas.escuro.borda
    },
    cartaoNova: {
      borderLeftWidth: 5,
      borderLeftColor: paletas.escuro.primaria
    },
    iconeRecipiente: {
      width: 55,
      height: 55,
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 15
    },
    textoRecipiente: {
      flex: 1
    },
    linha: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    cartaoTitulo: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 17,
      fontWeight: 'bold',
      flex: 1
    },
    descricao: {
      color: paletas.escuro.textoSecundario,
      fontSize: 14,
      marginTop: 6,
      lineHeight: 20
    },
    hora: {
      color: paletas.escuro.textoSecundario,
      fontSize: 13,
      marginLeft: 10
    },
    bolinha: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: paletas.escuro.primaria,
      marginLeft: 10,
      alignSelf: 'flex-start',
      marginTop: 8
    },
    vazioRecipiente: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 30,
      marginTop: 80
    },
    vazioTitulo: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 22,
      fontWeight: 'bold',
      marginTop: 20
    },
    vazioTexto: {
      color: paletas.escuro.textoSecundario,
      fontSize: 15,
      textAlign: 'center',
      marginTop: 10,
      lineHeight: 22
    }
  });

  // novaDespesa
  const estilosNovaDespesaEscuro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.escuro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },
    titulo: {
      flexShrink: 1,
      color: paletas.escuro.textoPrincipal,
      marginLeft: 10,
      fontSize: 19,
      fontWeight: '600'
    },
    adicionarValor: {
      flexWrap: 'wrap',
      gap: 12,
      flexDirection: 'row',
      backgroundColor: paletas.escuro.superficieSuave,
      padding: 12,
      margin: 16,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'space-between'
    },
    campoValor: {
      color: paletas.escuro.perigo,
      borderRadius: 10,
      flexGrow: 1,
      flexBasis: 140,
      minWidth: 0,
      backgroundColor: paletas.escuro.campo,
      minHeight: 46,
      paddingHorizontal: 10,
      justifyContent: 'center',
      fontWeight: '600',
      fontSize: 17
    },
    campo: {
      width: '100%',
      minHeight: 46,
      backgroundColor: paletas.escuro.campo,
      color: paletas.escuro.textoPrincipal,
      fontSize: 15,
      borderRadius: 10,
      paddingHorizontal: 12,
      marginBottom: 14
    },
    campoCaixa: {
      width: '100%',
      minHeight: 64,
      backgroundColor: paletas.escuro.campo,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingTop: 10,
      paddingBottom: 10,
      marginBottom: 14,
      justifyContent: 'center'
    },
    campoRotulo: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 11,
      fontWeight: '600',
      letterSpacing: 0.2,
      textTransform: 'uppercase',
      marginBottom: 4,
      marginLeft: 0
    },
    campoInterno: {
      color: paletas.escuro.textoSecundario,
      fontSize: 16,
      minHeight: 22,
      padding: 0,
      backgroundColor: 'transparent',
      flex: 1,
      fontWeight: '500',
      marginTop: -8
    },
    campoLinha: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10
    },
    campoIcone: {
      width: 30,
      height: 30,
      borderRadius: 8,
      backgroundColor: paletas.escuro.superficieElevada,
      alignItems: 'center',
      justifyContent: 'center'
    },
    campoCompleto: {
      paddingHorizontal: 16,
      marginBottom: 4
    },
    listaItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: paletas.escuro.superficieSuave,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginHorizontal: 16,
      marginBottom: 8,
      borderRadius: 10
    },
    iconeCaixa: {
      width: 38,
      height: 38,
      borderRadius: 8,
      backgroundColor: paletas.escuro.superficieElevada,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10
    },
    listaItemTexto: {
      flexShrink: 1,
      color: paletas.escuro.textoPrincipal,
      fontSize: 15,
      fontWeight: '600'
    },
    listaItemSecundario: {
      color: paletas.escuro.textoSecundario,
      fontSize: 13,
      marginTop: 4
    },
    salvarEnvoltorio: {
      paddingHorizontal: 16,
      marginTop: 8,
      marginBottom: 16
    },
    salvarBotao: {
      backgroundColor: paletas.escuro.primaria,
      paddingVertical: 12,
      paddingHorizontal: 16,
      minHeight: 50,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center'
    },
    salvarBotaoTexto: {
      color: paletas.escuro.sobrePrimaria,
      fontWeight: '700',
      fontSize: 16
    }
  });

  // novaReceita
  const estilosNovaReceitaEscuro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.escuro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },
    titulo: {
      flexShrink: 1,
      color: paletas.escuro.textoPrincipal,
      marginLeft: 10,
      fontSize: 19,
      fontWeight: '600'
    },
    adicionarValor: {
      flexWrap: 'wrap',
      gap: 12,
      flexDirection: 'row',
      backgroundColor: paletas.escuro.superficieSuave,
      padding: 12,
      margin: 16,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'space-between'
    },
    campoValor: {
      color: paletas.escuro.sucesso,
      borderRadius: 10,
      flexGrow: 1,
      flexBasis: 140,
      minWidth: 0,
      backgroundColor: paletas.escuro.campo,
      minHeight: 46,
      paddingHorizontal: 10,
      justifyContent: 'center',
      fontWeight: '600',
      fontSize: 17
    },
    campo: {
      width: '100%',
      minHeight: 46,
      backgroundColor: paletas.escuro.campo,
      color: paletas.escuro.textoPrincipal,
      fontSize: 15,
      borderRadius: 10,
      paddingHorizontal: 12,
      marginBottom: 14
    },
    campoCaixa: {
      width: '100%',
      minHeight: 64,
      backgroundColor: paletas.escuro.campo,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingTop: 10,
      paddingBottom: 10,
      marginBottom: 14,
      justifyContent: 'center'
    },
    campoRotulo: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 11,
      fontWeight: '600',
      letterSpacing: 0.2,
      textTransform: 'uppercase',
      marginBottom: 4,
      marginLeft: 0
    },
    campoInterno: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 16,
      minHeight: 22,
      padding: 0,
      backgroundColor: 'transparent',
      flex: 1,
      fontWeight: '500',
      marginTop: -8,
    },
    campoLinha: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10
    },
    campoIcone: {
      width: 30,
      height: 30,
      borderRadius: 8,
      backgroundColor: paletas.escuro.superficieElevada,
      alignItems: 'center',
      justifyContent: 'center'
    },
    campoCompleto: {
      paddingHorizontal: 16,
      marginBottom: 4
    },
    listaItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: paletas.escuro.superficieSuave,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginHorizontal: 16,
      marginBottom: 8,
      borderRadius: 10
    },
    iconeCaixa: {
      width: 38,
      height: 38,
      borderRadius: 8,
      backgroundColor: paletas.escuro.superficieElevada,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10
    },
    listaItemTexto: {
      flexShrink: 1,
      color: paletas.escuro.textoPrincipal,
      fontSize: 15,
      fontWeight: '600'
    },
    listaItemSecundario: {
      color: paletas.escuro.textoSecundario,
      fontSize: 13,
      marginTop: 4
    },
    salvarEnvoltorio: {
      paddingHorizontal: 16,
      marginTop: 8,
      marginBottom: 16
    },
    salvarBotao: {
      backgroundColor: paletas.escuro.primaria,
      paddingVertical: 12,
      paddingHorizontal: 16,
      minHeight: 50,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center'
    },
    salvarBotaoTexto: {
      color: paletas.escuro.sobrePrimaria,
      fontWeight: '700',
      fontSize: 16
    }
  });

  // novaSenha
  const estilosNovaSenhaEscuro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.escuro.fundo,
      justifyContent: 'center',
      paddingHorizontal: 24
    },
    conteudo: {
      width: '100%',
      alignItems: 'center'
    },
    descricao: {
      color: paletas.escuro.textoSecundario,
      fontSize: 15,
      textAlign: 'center',
      marginBottom: 30,
      lineHeight: 22
    },
    rotulo: {
      width: '100%',
      color: paletas.escuro.textoPrincipal,
      fontSize: 15,
      marginTop: 11,
      fontWeight: '600'
    },
    campo: {
      width: '100%',
      minHeight: 55,
      backgroundColor: paletas.escuro.superficie,
      borderRadius: 12,
      paddingHorizontal: 15,
      fontSize: 16,
      color: paletas.escuro.textoPrincipal,
      marginTop: 15
    },
    botao: {
      width: '100%',
      height: 45,
      backgroundColor: paletas.escuro.primaria,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 10
    },
    botaoTexto: {
      color: paletas.escuro.sobrePrimaria,
      fontSize: 15,
      fontWeight: 'bold'
    },
    erro: {
      color: paletas.escuro.perigo,
      fontSize: 13,
      marginTop: 8
    }
  });

  // perfil
  const estilosPerfilEscuro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.escuro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },
    perfilRecipiente: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      marginTop: 10,
      marginBottom: 30
    },
    perfilCirculo: {
      width: 85,
      height: 85,
      borderRadius: 50,
      borderWidth: 4,
      borderColor: paletas.escuro.borda,
      justifyContent: 'center',
      alignItems: 'center'
    },
    perfilInformacoes: {
      marginLeft: 18,
      flex: 1
    },
    settingsBotao: {
      marginLeft: 'auto',
      padding: 8,
      justifyContent: 'center',
      alignItems: 'center'
    },
    nome: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 24,
      fontWeight: 'bold'
    },
    email: {
      color: paletas.escuro.textoSecundario,
      fontSize: 15,
      marginTop: 4
    },
    resumoCartao: {
      backgroundColor: paletas.escuro.superficie,
      marginHorizontal: 15,
      borderRadius: 18,
      padding: 18,
      borderWidth: 1,
      borderColor: paletas.escuro.borda,
      marginBottom: 25
    },
    resumoTitulo: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 20
    },
    resumoLinha: {
      flexDirection: 'row',
      justifyContent: 'space-between'
    },
    itemResumo: {
      alignItems: 'center',
      flex: 1
    },
    rotuloResumo: {
      color: paletas.escuro.textoSecundario,
      fontSize: 12,
      marginTop: 8,
      marginBottom: 5,
      textAlign: 'center'
    },
    valorResumo: {
      color: paletas.escuro.textoPrincipal,
      fontWeight: 'bold',
      fontSize: 13,
      textAlign: 'center'
    },
    menuCartao: {
      backgroundColor: paletas.escuro.superficie,
      marginHorizontal: 15,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: paletas.escuro.borda,
      marginBottom: 20,
      overflow: 'hidden'
    },
    itemMenu: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 18,
      paddingVertical: 18,
      borderBottomWidth: 1,
      borderBottomColor: paletas.escuro.borda
    },
    itemEsquerda: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center'
    },
    itemTexto: {
      flexShrink: 1,
      color: paletas.escuro.textoPrincipal,
      fontSize: 16,
      marginLeft: 15
    },
    modalFundo: {
      flex: 1,
      backgroundColor: paletas.escuro.sobreposicao,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 25
    },
    modal: {
      maxWidth: 380,
      width: '100%',
      backgroundColor: paletas.escuro.superficie,
      borderRadius: 18,
      padding: 20,
      alignItems: 'center'
    },
    modalIcone: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: paletas.escuro.primaria,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20
    },
    modalTitulo: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 21,
      fontWeight: 'bold'
    },
    modalTexto: {
      color: paletas.escuro.textoSecundario,
      fontSize: 16,
      textAlign: 'center',
      marginTop: 12,
      marginBottom: 22
    },
    modalBotoes: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: '100%'
    },
    cancelar: {
      width: '47%',
      minHeight: 50,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: paletas.escuro.borda,
      justifyContent: 'center',
      alignItems: 'center'
    },
    cancelarTexto: {
      color: paletas.escuro.perigo,
      fontSize: 16,
      fontWeight: '700'
    },
    sair: {
      width: '47%',
      minHeight: 50,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 14,
      backgroundColor: paletas.escuro.primaria,
      justifyContent: 'center',
      alignItems: 'center'
    },
    sairTexto: {
      color: paletas.escuro.sobrePrimaria,
      fontSize: 16,
      fontWeight: '700'
    }
  });

  // recuperarSenha
  const estilosRecuperarSenhaEscuro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.escuro.fundo,
      justifyContent: 'center',
      paddingHorizontal: 24
    },
    conteudo: {
      width: '100%',
      alignItems: 'center'
    },
    descricao: {
      color: paletas.escuro.textoSecundario,
      fontSize: 15,
      textAlign: 'center',
      marginBottom: 30,
      lineHeight: 22
    },
    campoRecipiente1: {
      width: '100%',
      marginBottom: 20
    },
    campo: {
      width: '100%',
      minHeight: 55,
      backgroundColor: paletas.escuro.superficie,
      borderRadius: 12,
      paddingHorizontal: 15,
      fontSize: 16,
      color: paletas.escuro.textoPrincipal,
      marginTop: 25
    },
    botao: {
      width: '100%',
      height: 45,
      backgroundColor: paletas.escuro.primaria,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 10
    },
    botaoTexto: {
      color: paletas.escuro.sobrePrimaria,
      fontSize: 15,
      fontWeight: 'bold'
    },
    voltar: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 16,
      marginTop: 20,
      textDecorationLine: 'underline'
    },
    erro: {
      color: paletas.escuro.perigo,
      fontSize: 13,
      marginTop: 8
    }
  });

  // sobreApp
  const estilosSobreAppEscuro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.escuro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },
    mainCartao: {
      backgroundColor: paletas.escuro.superficie,
      marginHorizontal: 18,
      marginTop: 10,
      borderRadius: 16,
      paddingVertical: 24,
      paddingHorizontal: 20,
      alignItems: 'center',
      marginBottom: 18,
      borderWidth: 1,
      borderColor: paletas.escuro.borda
    },
    appNome: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 28,
      fontWeight: '600'
    },
    featuresCartao: {
      backgroundColor: paletas.escuro.featuresCard,
      marginHorizontal: 18,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: paletas.escuro.borda,
      padding: 16,
      marginBottom: 18
    },
    featuresTitulo: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 12
    },
    destaqueLinha: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 14
    },
    destaqueIcone: {
      width: 48,
      height: 48,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12
    },
    destaqueTexts: {
      flex: 1
    },
    destaqueTitulo: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 15,
      fontWeight: '700'
    },
    destaqueTexto: {
      color: paletas.escuro.textoSecundario,
      fontSize: 13,
      marginTop: 4
    },
    informacoesCartao: {
      backgroundColor: paletas.escuro.superficie,
      marginHorizontal: 18,
      borderRadius: 14,
      padding: 14,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: paletas.escuro.borda
    },
    informacoesTitulo: {
      color: paletas.escuro.textoPrincipal,
      fontSize: 16,
      fontWeight: '700',
      marginBottom: 6
    },
    informacoesTexto: {
      color: paletas.escuro.textoSecundario,
      fontSize: 13
    },
    contatoCartao: {
      backgroundColor: paletas.escuro.superficie,
      marginHorizontal: 18,
      borderRadius: 14,
      padding: 14,
      marginBottom: 18,
      borderWidth: 1,
      borderColor: paletas.escuro.borda,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    contatoEsquerda: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center'
    },
    contatoTexto: {
      flexShrink: 1,
      color: paletas.escuro.textoPrincipal,
      fontSize: 15,
      marginLeft: 10
    },
    rodape: {
      alignItems: 'center',
      marginTop: 10,
      marginBottom: 30
    },
    rodapeApp: {
      color: paletas.escuro.textoSecundario,
      fontSize: 14,
      marginBottom: 6
    },
    rodapeCopy: {
      color: paletas.escuro.textoSecundario,
      fontSize: 12
    }
  });
  const estilosTecladoEscuro = StyleSheet.create({
    autenticacaoRolagemConteudo: {
      flexGrow: 1,
      justifyContent: 'flex-start',
      paddingTop: 24,
      paddingBottom: 48
    },
    autenticacaoFormulario: {
      width: '100%',
      flexShrink: 0
    },
    desvioArea: {
      flex: 1
    },
    centralizadoRolagemConteudo: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingVertical: 24,
      paddingBottom: 48
    },
    rolagemConteudo: {
      flexGrow: 1,
      paddingBottom: 120
    },
    modalRolagemConteudo: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingVertical: 24
    }
  });
  const estilosCompartilhadosEscuro = StyleSheet.create({
    erroTexto: {
      color: paletas.escuro.perigo,
      fontSize: 14,
      marginVertical: 10,
      textAlign: 'center'
    },
    flexivel: {
      flexDirection: 'column',
      minWidth: 0,
      flex: 1
    },
    espacamentoInferior120: {
      paddingBottom: 120
    },
    espacamentoInferior130: {
      paddingBottom: 130
    },
    espacamentoInferior150: {
      paddingBottom: 150
    },
    linhaCentralizado: {
      flexDirection: 'row',
      alignItems: 'center'
    },
    telaCabecalhoLinha: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between'
    },
    entradaLogo: {
      flexShrink: 0,
      alignSelf: 'center',
      width: 150,
      height: 150,
      marginBottom: 24
    },
    suaveLegenda: {
      color: paletas.escuro.textoSuave,
      fontSize: 12
    },
    textoAlinhamentoDireita: {
      textAlign: 'right'
    },
    positivoTexto: {
      color: paletas.escuro.sucesso
    },
    negativoTexto: {
      color: paletas.escuro.perigo
    },
    destaqueRoxo: {
      backgroundColor: paletas.escuro.destaqueRoxo
    },
    destaqueAzul: {
      backgroundColor: paletas.escuro.destaqueAzul
    },
    destaqueVioleta: {
      backgroundColor: paletas.escuro.destaqueVioleta
    },
    destaqueVermelho: {
      backgroundColor: paletas.escuro.destaqueVermelho
    }
  });
  const opcoesTelasNavegacaoEscuro = {
    headerShown: false,
    headerStyle: {
      backgroundColor: paletas.escuro.fundo
    },
    headerTintColor: paletas.escuro.textoPrincipal,
    headerTitleStyle: {
      fontWeight: '600'
    },
    contentStyle: {
      backgroundColor: paletas.escuro.fundo
    }
  };
const estilosAppEscuro = {
  cores: paletas.escuro,
  gradientes: gradientesEscuro,
  estilosBarraNavegacao: estilosBarraNavegacaoEscuro,
  estilosBoasVindas: estilosBoasVindasEscuro,
  estilosCadastro: estilosCadastroEscuro,
  estilosCentralAjuda: estilosCentralAjudaEscuro,
  estilosConfiguracoes: estilosConfiguracoesEscuro,
  estilosCriarSenha: estilosCriarSenhaEscuro,
  estilosPainel: estilosPainelEscuro,
  estilosFluxoFinanceiro: estilosFluxoFinanceiroEscuro,
  estilosInicio: estilosInicioEscuro,
  estilosLogin: estilosLoginEscuro,
  estilosMetas: estilosMetasEscuro,
  estilosMeuCadastro: estilosMeuCadastroEscuro,
  estilosNotificacoes: estilosNotificacoesEscuro,
  estilosNovaDespesa: estilosNovaDespesaEscuro,
  estilosNovaReceita: estilosNovaReceitaEscuro,
  estilosNovaSenha: estilosNovaSenhaEscuro,
  estilosPerfil: estilosPerfilEscuro,
  estilosRecuperarSenha: estilosRecuperarSenhaEscuro,
  estilosSobreApp: estilosSobreAppEscuro,
  estilosTeclado: estilosTecladoEscuro,
  estilosCompartilhados: estilosCompartilhadosEscuro,
  opcoesTelasNavegacao: opcoesTelasNavegacaoEscuro,
};

  const gradientesClaro = {
    brand: ['#6C5CE7', '#5145FF', '#1809e0'],
    brandSoft: [paletas.claro.primariaSuave, paletas.claro.superficieAlternativa],
    success: ['#2ED573', '#17A863'],
    danger: ['#FF6B6B', '#E23E3E'],
    navBar: [paletas.claro.superficieAlternativa, paletas.claro.fundoAlternativo],
    fab: ['#7C6CFF', '#4800FF'],
    header: [paletas.claro.superficieAlternativa, paletas.claro.fundo]
  };
  const raiosClaro = {
    sm: 10,
    md: 16,
    lg: 24,
    xl: 28,
    pill: 999
  };
  const sombraClaro = {
    soft: {
      shadowColor: paletas.claro.sombraClaro,
      shadowOffset: {
        width: 0,
        height: 6
      },
      shadowOpacity: 0.25,
      shadowRadius: 12,
      elevation: 6
    },
    glowPrimary: {
      shadowColor: paletas.claro.sombraClaro,
      shadowOffset: {
        width: 0,
        height: 4
      },
      shadowOpacity: 0.55,
      shadowRadius: 14,
      elevation: 10
    }
  };

  // barraNavegacao
  const estilosBarraNavegacaoClaro = StyleSheet.create({
    // Menu expandido e navegação
    botaoFlutuantePressionavel: {
      alignItems: 'center',
      justifyContent: 'center',
      flex: 1
    },
    botaoFlutuante: {
      width: 70,
      height: 70,
      borderRadius: 35,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: -30,
      backgroundColor: paletas.claro.primaria,
      borderWidth: 4,
      borderColor: paletas.claro.fundoAlternativo,
      ...sombraClaro.soft
    },
    abaPressionavel: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 58
    },
    abaAnimadoConteudo: {
      alignItems: 'center'
    },
    abaCapsula: {
      paddingHorizontal: 14,
      paddingVertical: 4,
      borderRadius: raiosClaro.pill
    },
    abaTexto: {
      fontSize: 10,
      marginTop: 3,
      textAlign: 'center'
    },
    ativoPonto: {
      width: 4,
      height: 4,
      borderRadius: 2,
      backgroundColor: paletas.claro.primaria,
      marginTop: 3
    },
    expandidoMenu: {
      position: 'absolute',
      bottom: 92,
      width: '94%',
      maxWidth: 420,
      alignSelf: 'center',
      paddingHorizontal: 8,
      backgroundColor: paletas.claro.superficieAlternativa,
      borderRadius: raiosClaro.lg,
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-around',
      zIndex: 9,
      borderWidth: 1,
      borderColor: paletas.claro.borda,
      ...sombraClaro.soft
    },
    expandidoMenuItem: {
      alignItems: 'center',
      justifyContent: 'center',
      width: '22%',
      paddingVertical: 10,
      marginVertical: 4,
      borderRadius: raiosClaro.md
    },
    expandidoMenuIcone: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: paletas.claro.primariaSuave,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 6
    },
    expandidoMenuRotulo: {
      color: paletas.claro.textoPrincipal,
      fontSize: 11,
      fontWeight: '600',
      textAlign: 'center'
    },
    atualSobreposicao: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: paletas.claro.sobreposicao,
      zIndex: 8
    },
    atualAbaBarra: {
      position: 'absolute',
      bottom: 8,
      alignSelf: 'center',
      width: '94%',
      maxWidth: 420,
      zIndex: 10,
      flexDirection: 'row',
      minHeight: 76,
      paddingVertical: 6,
      borderRadius: raiosClaro.xl,
      borderWidth: 1,
      borderColor: paletas.claro.borda,
      paddingHorizontal: 6,
      alignItems: 'center',
      backgroundColor: paletas.claro.fundoAlternativo,
      ...sombraClaro.soft
    }
  });

  // boasVindas
  const estilosBoasVindasClaro = StyleSheet.create({
    tela: {
      flex: 1,
      backgroundColor: paletas.claro.fundo,
      justifyContent: 'center',
      alignItems: 'stretch',
      paddingHorizontal: 24
    },
    ilustracao: {
      alignSelf: 'center',
      width: 200,
      height: 180,
      marginBottom: 60
    },
    cartao: {
      width: '100%',
      backgroundColor: paletas.claro.superficieSuave,
      borderRadius: 20,
      alignItems: 'center'
    },
    titulo: {
      color: paletas.claro.textoPrincipal,
      fontSize: 22,
      fontWeight: '600',
      marginTop: 10,
      textAlign: 'center'
    },
    subtitulo: {
      color: paletas.claro.textoSecundario,
      fontSize: 14,
      textAlign: 'center',
      marginBottom: 20,
      paddingLeft: 20,
      paddingRight: 20
    },
    botao: {
      width: '90%',
      minHeight: 48,
      backgroundColor: paletas.claro.primaria,
      borderRadius: 10,
      paddingLeft: 24,
      paddingBottom: 20,
      paddingTop: 20,
      paddingRight: 24,
      marginTop: 20,
      alignItems: 'center'
    },
    textoBotao: {
      color: paletas.claro.sobrePrimaria,
      fontSize: 15,
      fontWeight: 'bold'
    },
    link: {
      color: paletas.claro.textoSecundario,
      fontSize: 14,
      marginTop: 10,
      marginBottom: 15,
      textAlign: 'center'
    }
  });

  // cadastro
  const estilosCadastroClaro = StyleSheet.create({
    recipiente: {
      flex: 1,
      marginTop: "20%",
      backgroundColor: paletas.claro.fundo,
      justifyContent: 'center',
      paddingHorizontal: 24
    },
    campo: {
      width: '100%',
      minHeight: 52,
      backgroundColor: paletas.claro.superficie,
      color: paletas.claro.textoPrincipal,
      fontSize: 16,
      borderRadius: 12,
      paddingHorizontal: 16,
      marginBottom: 18
    },
    botao: {
      backgroundColor: paletas.claro.primaria,
      borderRadius: 10,
      padding: 14,
      marginTop: 20,
      alignItems: 'center'
    },
    botaoTexto: {
      color: paletas.claro.sobrePrimaria,
      fontSize: 15,
      fontWeight: 'bold'
    },
    erro: {
      color: paletas.claro.perigo,
      fontSize: 13,
      marginTop: 4
    }
  });

  // centralAjuda
  const estilosCentralAjudaClaro = StyleSheet.create({
    recipiente: {
      flex: 1,
      maxWidth: '100%',
      backgroundColor: paletas.claro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },
    cartao: {
      backgroundColor: paletas.claro.superficieAlternativa,
      marginHorizontal: 18,
      marginTop: 20,
      marginBottom: 20,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: paletas.claro.borda,
      paddingVertical: 12,
      overflow: 'hidden',
      maxWidth: '100%'
    },
    cartaoTitulo: {
      color: paletas.claro.textoPrincipal,
      fontSize: 20,
      fontWeight: 'bold',
      marginHorizontal: 18,
      marginTop: 18,
      marginBottom: 12
    },
    itemMenu: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 18,
      paddingVertical: 18,
      flexWrap: 'wrap',
      maxWidth: '100%'
    },
    itemEsquerda: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center',
      flexShrink: 1
    },
    itemTexto: {
      color: paletas.claro.textoPrincipal,
      fontSize: 16,
      marginLeft: 15,
      flexShrink: 1,
      maxWidth: '100%'
    },
    divisor: {
      height: 1,
      backgroundColor: paletas.claro.divisor,
      marginHorizontal: 18
    },
    cartaoInformacoes: {
      backgroundColor: paletas.claro.superficie,
      marginHorizontal: 18,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: paletas.claro.borda,
      padding: 18,
      marginBottom: 20
    },
    cartaoInformacoesTitulo: {
      color: paletas.claro.textoPrincipal,
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 10
    },
    cartaoInformacoesTexto: {
      color: paletas.claro.textoSecundario,
      fontSize: 15,
      lineHeight: 22
    },
    contatoBotao: {
      backgroundColor: paletas.claro.primaria,
      marginHorizontal: 18,
      height: 56,
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'row'
    },
    contatoTexto: {
      color: paletas.claro.sobrePrimaria,
      fontSize: 17,
      fontWeight: 'bold',
      marginLeft: 10
    }
  });

  // configuracoes
  const estilosConfiguracoesClaro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.claro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },
    cartao: {
      backgroundColor: paletas.claro.superficie,
      marginHorizontal: 18,
      marginTop: 18,
      borderRadius: 22,
      borderWidth: 2,
      borderColor: paletas.claro.borda,
      paddingVertical: 5,
      overflow: 'hidden'
    },
    cartaoTitulo: {
      color: paletas.claro.textoPrincipal,
      fontSize: 20,
      fontWeight: 'bold',
      marginHorizontal: 18,
      marginTop: 18,
      marginBottom: 12
    },
    item: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 18,
      paddingVertical: 18
    },
    itemEsquerda: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center'
    },
    itemTexto: {
      flexShrink: 1,
      color: paletas.claro.textoPrincipal,
      fontSize: 17,
      marginLeft: 15,
      fontWeight: '500'
    },
    divisor: {
      height: 1,
      backgroundColor: paletas.claro.divisor
    }
  });

  // criarSenha
  const estilosCriarSenhaClaro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.claro.fundo,
      justifyContent: 'center',
      paddingHorizontal: 24
    },
    conteudo: {
      width: '100%',
      alignItems: 'center'
    },
    rotulo: {
      width: '100%',
      color: paletas.claro.textoPrincipal,
      fontSize: 15,
      marginTop: 11,
      fontWeight: '600'
    },
    campo: {
      width: '100%',
      minHeight: 55,
      backgroundColor: paletas.claro.superficie,
      borderRadius: 12,
      paddingHorizontal: 15,
      fontSize: 16,
      color: paletas.claro.textoPrincipal,
      marginTop: 15
    },
    botao: {
      width: '100%',
      height: 45,
      backgroundColor: paletas.claro.primaria,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 10
    },
    botaoTexto: {
      color: paletas.claro.sobrePrimaria,
      fontSize: 15,
      fontWeight: 'bold'
    },
    erro: {
      color: paletas.claro.perigo,
      fontSize: 13,
      marginTop: 8
    }
  });

  // dashboard
  const estilosPainelClaro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.claro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },

  });

  // fluxoFinanceiro
  const estilosFluxoFinanceiroClaro = StyleSheet.create({
    recipiente: {
      backgroundColor: paletas.claro.fundo,
      alignItems: 'stretch',
      flex: 1,
    },
    filtroRecipiente: {
      flexDirection: 'row',
      backgroundColor: paletas.claro.superficie,
      borderRadius: 30,
      padding: 3,
      marginTop: 10,
      marginHorizontal: 20,
      borderWidth: 1,
      borderColor: paletas.claro.borda
    },
    botaoFiltro: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 25,
      alignItems: 'center'
    },
    botaoAtivo: {
      backgroundColor: paletas.claro.primaria
    },
    textoABA: {
      color: paletas.claro.textoPrincipal,
      fontSize: 14,
      fontWeight: '600'
    },
    textoFiltro: {
      alignSelf: 'flex-end',
      color: paletas.claro.textoPrincipal,
      fontSize: 14,
      backgroundColor: "#251eae",
      paddingHorizontal: 15,
      paddingVertical: 8,
      borderRadius: 20,
      marginBottom: 15,
    },
    textoAtivo: {
      color: paletas.claro.sobrePrimaria,
      fontWeight: 'bold'
    },
    dados: {
      marginTop: 20,
      backgroundColor: paletas.claro.superficie,
      borderRadius: 18,
      padding: 16,
      marginHorizontal: 20,
      marginBottom: 20
    },
    dadosTitulo: {
      color: paletas.claro.textoPrincipal,
      fontSize: 24,
      fontWeight: '700',
      marginBottom: 16
    },
    dadosTexto: {
      color: "#ffffff",
      fontSize: 14,
      marginTop: 12
    },
    transacaoItem: {
      flexWrap: 'nowrap',
      gap: 6,
      justifyContent: 'flex-start',
      alignItems: 'stretch',
      paddingVertical: 10,
      paddingHorizontal: 12,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: paletas.claro.borda,
      borderRadius: 14,
      backgroundColor: paletas.claro.superficieElevada,
    },
    transacaoDescricao: {
      color: paletas.claro.textoPrincipal,
      fontSize: 16,
      fontWeight: '600'
    },
    transacaoCategoria: {
      color: paletas.claro.textoSecundario,
      fontSize: 12,
      marginTop: 4
    },
    transacaoConta: {
      color: paletas.claro.textoSecundario,
      fontSize: 12,
      marginTop: -2
    },
    transacaoDireita: {
      flexShrink: 0,
      width: "100",
      alignItems: 'flex-end'
    },
    transacaoValor: {
      fontSize: 15,
      fontWeight: '700'
    },
    receita: {
      color: paletas.claro.sucesso
    },
    despesa: {
      color: paletas.claro.perigo
    },
    transacaoData: {
      color: paletas.claro.textoSecundario,
      fontSize: 12,
      marginTop: 4
    }
  });

  // inicio
  const estilosInicioClaro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.claro.fundo
    },
    // Cabeçalho com gradiente
    cabecalho: {
      paddingTop: 18,
      paddingBottom: 26,
      paddingHorizontal: 16,
      borderBottomLeftRadius: raiosClaro.xl,
      borderBottomRightRadius: raiosClaro.xl
    },
    perfilContaine: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 4,
      marginRight: 12,
      minWidth: 0
    },
    perfilCirculo: {
      width: 70,
      height: 70,
      borderRadius: 35,
      borderWidth: 2.5,
      borderColor: paletas.claro.primaria,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: paletas.claro.superficieAlternativa
    },
    perfilInformacoes: {
      marginLeft: 16,
      flexShrink: 1,
      minWidth: 0
    },
    saudacaoRotulo: {
      color: paletas.claro.textoSuave,
      fontSize: 13,
      fontWeight: '500'
    },
    nome: {
      color: paletas.claro.textoPrincipal,
      fontSize: 21,
      fontWeight: 'bold',
      marginTop: 1
    },
    sinoBotao: {
      width: 44,
      height: 44,
      flexShrink: 0,
      borderRadius: 22,
      backgroundColor: paletas.claro.superficieAlternativa,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: paletas.claro.borda
    },
    // Saldo
    saldoRecipiente: {
      marginTop: 20,
      padding: 20,
      borderRadius: raiosClaro.xl,
      minHeight: 140,
      ...sombraClaro.glowPrimary
    },
    saldoSuperiorLinha: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    tituloSaldo: {
      fontSize: 15,
      fontWeight: '600',
      color: paletas.claro.sobrePrimaria
    },
    valor: {
      marginTop: 10,
      fontSize: 36,
      fontWeight: 'bold',
      color: paletas.claro.sobrePrimaria
    },
    saldoRodapeLinha: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 14
    },
    saldoRodapeTexto: {
      flexShrink: 1,
      color: paletas.claro.sobrePrimaria,
      fontSize: 12,
      marginLeft: 6
    },
    // Conteúdo
    conteudo: {
      paddingHorizontal: 16
    },
    titulo: {
      fontSize: 25,
      marginTop: -10,
      fontWeight: '700',
      color: paletas.claro.textoPrincipal
    },
    cartao: {
      backgroundColor: paletas.claro.superficie,
      padding: 16,
      borderRadius: raiosClaro.lg,
      marginRight: 12,
      width: 160,
      minHeight: 150,
      borderWidth: 1,
      borderColor: paletas.claro.borda,
      justifyContent: 'flex-start'
    },
    cartaoIconeSelo: {
      width: 42,
      height: 42,
      borderRadius: 21,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10
    },
    cartaoTitulo: {
      fontSize: 15.1,
      fontWeight: '600',
      color: paletas.claro.textoSecundario
    },
    cartaoValor: {
      marginTop: 4,
      fontSize: 18,
      fontWeight: 'bold',
      color: paletas.claro.textoPrincipal
    },
    cartaoComparacao: {
      fontSize: 11,
      marginTop: 4,
      fontWeight: '600'
    },
    // Distribuição de renda
  });

  // layout


  // login
  const estilosLoginClaro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.claro.fundo,
      justifyContent: 'center',
      paddingHorizontal: 24
    },
    rotulo: {
      color: paletas.claro.textoSecundario,
      fontSize: 14,
      marginTop: 12,
      marginBottom: 4
    },
    campo: {
      backgroundColor: paletas.claro.superficie,
      borderRadius: 10,
      padding: 12,
      color: paletas.claro.textoPrincipal,
      fontSize: 15
    },
    botao: {
      backgroundColor: paletas.claro.primaria,
      borderRadius: 10,
      padding: 14,
      marginTop: 20,
      alignItems: 'center'
    },
    textoBotao: {
      color: paletas.claro.sobrePrimaria,
      fontSize: 15,
      fontWeight: 'bold'
    },
    link: {
      color: paletas.claro.textoSecundario,
      fontSize: 14,
      marginTop: 16,
      textAlign: 'center'
    },
    link2: {
      color: paletas.claro.textoLink,
      fontSize: 12,
      marginTop: 16,
      textAlign: 'left'
    },
    erro: {
      color: paletas.claro.perigo,
      fontSize: 13,
      marginTop: 8
    }
  });

  // metas
  const estilosMetasClaro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.claro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },
    cartao: {
      backgroundColor: paletas.claro.superficieSuave,
      borderRadius: 20,
      padding: 18,
      marginHorizontal: '5%',
      marginBottom: 18
    },
    cartaoCabecalho: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 15
    },
    cartaoConcluida: {
      borderWidth: 1,
      borderColor: paletas.claro.sucesso
    },
    acoesCartao: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6
    },
    botaoAcao: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: paletas.claro.superficieElevada,
      justifyContent: 'center',
      alignItems: 'center'
    },
    nomeMeta: {
      color: paletas.claro.textoPrincipal,
      fontSize: 20,
      fontWeight: 'bold',
      marginLeft: 12,
      flex: 1
    },
    progressoFundo: {
      width: '100%',
      height: 10,
      backgroundColor: paletas.claro.superficieElevada,
      borderRadius: 50,
      overflow: 'hidden'
    },
    progressoFill: {
      height: '100%',
      backgroundColor: paletas.claro.primaria,
      borderRadius: 50
    },
    progressoFillConcluida: {
      backgroundColor: paletas.claro.sucesso
    },
    concluidaSelo: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingVertical: 7,
      paddingHorizontal: 10,
      borderRadius: 12,
      backgroundColor: paletas.claro.superficieElevada,
      marginBottom: 12
    },
    concluidaTexto: {
      color: paletas.claro.sucesso,
      fontSize: 14,
      fontWeight: 'bold'
    },
    informacoesLinha: {
      flexWrap: 'wrap',
      gap: 8,
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 12
    },
    valor: {
      color: paletas.claro.textoSecundario,
      fontSize: 15
    },
    statusMeta: {
      color: paletas.claro.textoSecundario,
      fontSize: 14,
      marginTop: 8
    },
    statusConcluida: {
      color: paletas.claro.sucesso,
      fontWeight: 'bold'
    },
    porcentagem: {
      color: paletas.claro.textoLink,
      fontWeight: 'bold',
      fontSize: 20,
      marginTop: 12,
      textAlign: 'right'
    },
    porcentagemConcluida: {
      color: paletas.claro.sucesso
    },
    botaoAdicionar: {
      position: 'absolute',
      bottom: 95,
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: paletas.claro.primaria,
      paddingHorizontal: 16,
      minHeight: 50,
      borderRadius: 14,
      elevation: 10
    },
    botaoTexto: {
      color: paletas.claro.sobrePrimaria,
      fontSize: 16,
      fontWeight: '700',
      marginLeft: 8
    },
    modalFundo: {
      flexGrow: 1,
      backgroundColor: paletas.claro.sobreposicao,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 25
    },
    modal: {
      maxWidth: 380,
      width: '100%',
      backgroundColor: paletas.claro.superficieSuave,
      borderRadius: 18,
      padding: 20
    },
    modalFundoExcluir: {
      flex: 1,
      backgroundColor: paletas.claro.sobreposicao,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 25
    },
    modalExcluir: {
      maxWidth: 380,
      width: '100%',
      backgroundColor: paletas.claro.superficieSuave,
      borderRadius: 18,
      padding: 20,
      alignItems: 'center'
    },
    iconeExcluir: {
      width: 58,
      height: 58,
      borderRadius: 29,
      backgroundColor: paletas.claro.superficieElevada,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 12
    },
    textoConfirmacao: {
      color: paletas.claro.textoSecundario,
      fontSize: 15,
      lineHeight: 22,
      textAlign: 'center',
      marginBottom: 8
    },
    modalTitulo: {
      color: paletas.claro.textoPrincipal,
      fontSize: 21,
      fontWeight: 'bold',
      marginBottom: 16,
      textAlign: 'center'
    },
    campo: {
      width: '100%',
      minHeight: 55,
      backgroundColor: paletas.claro.campo,
      borderRadius: 14,
      paddingHorizontal: 15,
      color: paletas.claro.textoPrincipal,
      fontSize: 16,
      marginBottom: 15
    },
    modalBotoes: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 10,
      marginTop: 10
    },
    cancelar: {
      width: '47%',
      minHeight: 50,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: paletas.claro.borda,
      justifyContent: 'center',
      alignItems: 'center'
    },
    cancelarTexto: {
      color: paletas.claro.textoPrincipal,
      fontSize: 16,
      fontWeight: '700'
    },
    salvar: {
      width: '47%',
      minHeight: 50,
      paddingVertical: 12,
      paddingHorizontal: 16,
      backgroundColor: paletas.claro.primaria,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center'
    },
    salvarTexto: {
      color: paletas.claro.sobrePrimaria,
      fontSize: 16,
      fontWeight: '700'
    },
    sair: {
      width: '47%',
      minHeight: 50,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 14,
      backgroundColor: paletas.claro.primaria,
      justifyContent: 'center',
      alignItems: 'center'
    },
    sairTexto: {
      color: paletas.claro.sobrePrimaria,
      fontSize: 16,
      fontWeight: '700'
    }
  });

  // meuCadastro
  const estilosMeuCadastroClaro = StyleSheet.create({
    salvarBotaoDesabilitado: {
      opacity: 0.6
    },
    recipiente: {
      flex: 1,
      backgroundColor: paletas.claro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },
    cartao: {
      marginTop: 20,
      backgroundColor: paletas.claro.superficie,
      marginHorizontal: 18,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: paletas.claro.borda,
      padding: 18
    },
    perfilLinha: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20
    },
    perfilCirculo: {
      width: 68,
      height: 68,
      borderRadius: 34,
      borderWidth: 2,
      borderColor: paletas.claro.primaria,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 16,
      backgroundColor: paletas.claro.superficieAlternativa
    },
    perfilInformacoes: {
      flex: 1
    },
    perfilNome: {
      color: paletas.claro.textoPrincipal,
      fontSize: 20,
      fontWeight: 'bold'
    },
    perfilEmail: {
      color: paletas.claro.textoSecundario,
      fontSize: 14,
      marginTop: 4
    },
    perfilSubtitulo: {
      color: paletas.claro.textoSecundario,
      fontSize: 14,
      lineHeight: 20
    },
    cartaoTitulo: {
      color: paletas.claro.textoPrincipal,
      fontSize: 20,
      fontWeight: 'bold',
      marginBottom: 18
    },
    campo: {
      width: '100%',
      minHeight: 55,
      backgroundColor: paletas.claro.campo,
      color: paletas.claro.textoPrincipal,
      fontSize: 16,
      borderRadius: 14,
      paddingHorizontal: 16,
      marginBottom: 15,
      borderWidth: 1,
      borderColor: paletas.claro.borda
    },
    itemBotao: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 16,
      paddingHorizontal: 12,
      backgroundColor: paletas.claro.campo,
      borderRadius: 14
    },
    itemEsquerda: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center'
    },
    itemTexto: {
      flexShrink: 1,
      color: paletas.claro.textoPrincipal,
      fontSize: 16,
      marginLeft: 14
    },
    salvarBotao: {
      backgroundColor: paletas.claro.primaria,
      paddingVertical: 12,
      paddingHorizontal: 16,
      minHeight: 50,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center'
    },
    salvarBotaoTexto: {
      color: paletas.claro.sobrePrimaria,
      fontWeight: '700',
      fontSize: 16
    }
  });

  // notificacoes
  const estilosNotificacoesClaro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.claro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },
    secundarioTitulo: {
      color: paletas.claro.textoSecundario,
      fontSize: 16,
      marginHorizontal: 20,
      marginTop: 20,
      marginBottom: 15
    },
    cartao: {
      backgroundColor: paletas.claro.superficie,
      marginHorizontal: 18,
      marginBottom: 15,
      borderRadius: 20,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: paletas.claro.borda
    },
    cartaoNova: {
      borderLeftWidth: 5,
      borderLeftColor: paletas.claro.primaria
    },
    iconeRecipiente: {
      width: 55,
      height: 55,
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 15
    },
    textoRecipiente: {
      flex: 1
    },
    linha: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    cartaoTitulo: {
      color: paletas.claro.textoPrincipal,
      fontSize: 17,
      fontWeight: 'bold',
      flex: 1
    },
    descricao: {
      color: paletas.claro.textoSecundario,
      fontSize: 14,
      marginTop: 6,
      lineHeight: 20
    },
    hora: {
      color: paletas.claro.textoSecundario,
      fontSize: 13,
      marginLeft: 10
    },
    bolinha: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: paletas.claro.primaria,
      marginLeft: 10,
      alignSelf: 'flex-start',
      marginTop: 8
    },
    vazioRecipiente: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 30,
      marginTop: 80
    },
    vazioTitulo: {
      color: paletas.claro.textoPrincipal,
      fontSize: 22,
      fontWeight: 'bold',
      marginTop: 20
    },
    vazioTexto: {
      color: paletas.claro.textoSecundario,
      fontSize: 15,
      textAlign: 'center',
      marginTop: 10,
      lineHeight: 22
    }
  });

  // novaDespesa
  const estilosNovaDespesaClaro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.claro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },
    titulo: {
      flexShrink: 1,
      color: paletas.claro.textoPrincipal,
      marginLeft: 10,
      fontSize: 19,
      fontWeight: '600'
    },
    adicionarValor: {
      flexWrap: 'wrap',
      gap: 12,
      flexDirection: 'row',
      backgroundColor: paletas.claro.superficieSuave,
      padding: 12,
      margin: 16,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'space-between'
    },
    campoValor: {
      color: paletas.claro.perigo,
      borderRadius: 10,
      flexGrow: 1,
      flexBasis: 140,
      minWidth: 0,
      backgroundColor: paletas.claro.campo,
      minHeight: 46,
      paddingHorizontal: 10,
      justifyContent: 'center',
      fontWeight: '600',
      fontSize: 17
    },
    campo: {
      width: '100%',
      minHeight: 46,
      backgroundColor: paletas.claro.campo,
      color: paletas.claro.textoPrincipal,
      fontSize: 15,
      borderRadius: 10,
      paddingHorizontal: 12,
      marginBottom: 14
    },
    campoCaixa: {
      width: '100%',
      minHeight: 64,
      backgroundColor: paletas.claro.campo,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingTop: 10,
      paddingBottom: 10,
      marginBottom: 14,
      justifyContent: 'center'
    },
    campoRotulo: {
      color: paletas.claro.textoPrincipal,
      fontSize: 11,
      fontWeight: '600',
      letterSpacing: 0.2,
      textTransform: 'uppercase',
      marginBottom: 4,
      marginLeft: 0
    },
    campoInterno: {
      color: paletas.claro.textoSecundario,
      fontSize: 16,
      minHeight: 22,
      padding: 0,
      backgroundColor: 'transparent',
      flex: 1,
      fontWeight: '500',
      marginTop: -8
    },
    campoLinha: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10
    },
    campoIcone: {
      width: 30,
      height: 30,
      borderRadius: 8,
      backgroundColor: paletas.claro.superficieElevada,
      alignItems: 'center',
      justifyContent: 'center'
    },
    campoCompleto: {
      paddingHorizontal: 16,
      marginBottom: 4
    },
    listaItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: paletas.claro.superficieSuave,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginHorizontal: 16,
      marginBottom: 8,
      borderRadius: 10
    },
    iconeCaixa: {
      width: 38,
      height: 38,
      borderRadius: 8,
      backgroundColor: paletas.claro.superficieElevada,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10
    },
    listaItemTexto: {
      flexShrink: 1,
      color: paletas.claro.textoPrincipal,
      fontSize: 15,
      fontWeight: '600'
    },
    listaItemSecundario: {
      color: paletas.claro.textoSecundario,
      fontSize: 13,
      marginTop: 4
    },
    salvarEnvoltorio: {
      paddingHorizontal: 16,
      marginTop: 8,
      marginBottom: 16
    },
    salvarBotao: {
      backgroundColor: paletas.claro.primaria,
      paddingVertical: 12,
      paddingHorizontal: 16,
      minHeight: 50,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center'
    },
    salvarBotaoTexto: {
      color: paletas.claro.sobrePrimaria,
      fontWeight: '700',
      fontSize: 16
    }
  });

  // novaReceita
  const estilosNovaReceitaClaro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.claro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },
    titulo: {
      flexShrink: 1,
      color: paletas.claro.textoPrincipal,
      marginLeft: 10,
      fontSize: 19,
      fontWeight: '600'
    },
    adicionarValor: {
      flexWrap: 'wrap',
      gap: 12,
      flexDirection: 'row',
      backgroundColor: paletas.claro.superficieSuave,
      padding: 12,
      margin: 16,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'space-between'
    },
    campoValor: {
      color: paletas.claro.sucesso,
      borderRadius: 10,
      flexGrow: 1,
      flexBasis: 140,
      minWidth: 0,
      backgroundColor: paletas.claro.campo,
      minHeight: 46,
      paddingHorizontal: 10,
      justifyContent: 'center',
      fontWeight: '600',
      fontSize: 17
    },
    campo: {
      width: '100%',
      minHeight: 46,
      backgroundColor: paletas.claro.campo,
      color: paletas.claro.textoPrincipal,
      fontSize: 15,
      borderRadius: 10,
      paddingHorizontal: 12,
      marginBottom: 14
    },
    campoCaixa: {
      width: '100%',
      minHeight: 64,
      backgroundColor: paletas.claro.campo,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingTop: 10,
      paddingBottom: 10,
      marginBottom: 14,
      justifyContent: 'center'
    },
    campoRotulo: {
      color: paletas.claro.textoPrincipal,
      fontSize: 11,
      fontWeight: '600',
      letterSpacing: 0.2,
      textTransform: 'uppercase',
      marginBottom: 4,
      marginLeft: 0
    },
    campoInterno: {
      color: paletas.claro.textoPrincipal,
      fontSize: 16,
      minHeight: 22,
      padding: 0,
      backgroundColor: 'transparent',
      flex: 1,
      fontWeight: '500',
      marginTop: -8,
    },
    campoLinha: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10
    },
    campoIcone: {
      width: 30,
      height: 30,
      borderRadius: 8,
      backgroundColor: paletas.claro.superficieElevada,
      alignItems: 'center',
      justifyContent: 'center'
    },
    campoCompleto: {
      paddingHorizontal: 16,
      marginBottom: 4
    },
    listaItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: paletas.claro.superficieSuave,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginHorizontal: 16,
      marginBottom: 8,
      borderRadius: 10
    },
    iconeCaixa: {
      width: 38,
      height: 38,
      borderRadius: 8,
      backgroundColor: paletas.claro.superficieElevada,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10
    },
    listaItemTexto: {
      flexShrink: 1,
      color: paletas.claro.textoPrincipal,
      fontSize: 15,
      fontWeight: '600'
    },
    listaItemSecundario: {
      color: paletas.claro.textoSecundario,
      fontSize: 13,
      marginTop: 4
    },
    salvarEnvoltorio: {
      paddingHorizontal: 16,
      marginTop: 8,
      marginBottom: 16
    },
    salvarBotao: {
      backgroundColor: paletas.claro.primaria,
      paddingVertical: 12,
      paddingHorizontal: 16,
      minHeight: 50,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center'
    },
    salvarBotaoTexto: {
      color: paletas.claro.sobrePrimaria,
      fontWeight: '700',
      fontSize: 16
    }
  });

  // novaSenha
  const estilosNovaSenhaClaro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.claro.fundo,
      justifyContent: 'center',
      paddingHorizontal: 24
    },
    conteudo: {
      width: '100%',
      alignItems: 'center'
    },
    descricao: {
      color: paletas.claro.textoSecundario,
      fontSize: 15,
      textAlign: 'center',
      marginBottom: 30,
      lineHeight: 22
    },
    rotulo: {
      width: '100%',
      color: paletas.claro.textoPrincipal,
      fontSize: 15,
      marginTop: 11,
      fontWeight: '600'
    },
    campo: {
      width: '100%',
      minHeight: 55,
      backgroundColor: paletas.claro.superficie,
      borderRadius: 12,
      paddingHorizontal: 15,
      fontSize: 16,
      color: paletas.claro.textoPrincipal,
      marginTop: 15
    },
    botao: {
      width: '100%',
      height: 45,
      backgroundColor: paletas.claro.primaria,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 10
    },
    botaoTexto: {
      color: paletas.claro.sobrePrimaria,
      fontSize: 15,
      fontWeight: 'bold'
    },
    erro: {
      color: paletas.claro.perigo,
      fontSize: 13,
      marginTop: 8
    }
  });

  // perfil
  const estilosPerfilClaro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.claro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },
    perfilRecipiente: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      marginTop: 10,
      marginBottom: 30
    },
    perfilCirculo: {
      width: 85,
      height: 85,
      borderRadius: 50,
      borderWidth: 4,
      borderColor: paletas.claro.borda,
      justifyContent: 'center',
      alignItems: 'center'
    },
    perfilInformacoes: {
      marginLeft: 18,
      flex: 1
    },
    settingsBotao: {
      marginLeft: 'auto',
      padding: 8,
      justifyContent: 'center',
      alignItems: 'center'
    },
    nome: {
      color: paletas.claro.textoPrincipal,
      fontSize: 24,
      fontWeight: 'bold'
    },
    email: {
      color: paletas.claro.textoSecundario,
      fontSize: 15,
      marginTop: 4
    },
    resumoCartao: {
      backgroundColor: paletas.claro.superficie,
      marginHorizontal: 15,
      borderRadius: 18,
      padding: 18,
      borderWidth: 1,
      borderColor: paletas.claro.borda,
      marginBottom: 25
    },
    resumoTitulo: {
      color: paletas.claro.textoPrincipal,
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 20
    },
    resumoLinha: {
      flexDirection: 'row',
      justifyContent: 'space-between'
    },
    itemResumo: {
      alignItems: 'center',
      flex: 1
    },
    rotuloResumo: {
      color: paletas.claro.textoSecundario,
      fontSize: 12,
      marginTop: 8,
      marginBottom: 5,
      textAlign: 'center'
    },
    valorResumo: {
      color: paletas.claro.textoPrincipal,
      fontWeight: 'bold',
      fontSize: 13,
      textAlign: 'center'
    },
    menuCartao: {
      backgroundColor: paletas.claro.superficie,
      marginHorizontal: 15,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: paletas.claro.borda,
      marginBottom: 20,
      overflow: 'hidden'
    },
    itemMenu: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 18,
      paddingVertical: 18,
      borderBottomWidth: 1,
      borderBottomColor: paletas.claro.borda
    },
    itemEsquerda: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center'
    },
    itemTexto: {
      flexShrink: 1,
      color: paletas.claro.textoPrincipal,
      fontSize: 16,
      marginLeft: 15
    },
    modalFundo: {
      flex: 1,
      backgroundColor: paletas.claro.sobreposicao,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 25
    },
    modal: {
      maxWidth: 380,
      width: '100%',
      backgroundColor: paletas.claro.superficie,
      borderRadius: 18,
      padding: 20,
      alignItems: 'center'
    },
    modalIcone: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: paletas.claro.primaria,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20
    },
    modalTitulo: {
      color: paletas.claro.textoPrincipal,
      fontSize: 21,
      fontWeight: 'bold'
    },
    modalTexto: {
      color: paletas.claro.textoSecundario,
      fontSize: 16,
      textAlign: 'center',
      marginTop: 12,
      marginBottom: 22
    },
    modalBotoes: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: '100%'
    },
    cancelar: {
      width: '47%',
      minHeight: 50,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: paletas.claro.borda,
      justifyContent: 'center',
      alignItems: 'center'
    },
    cancelarTexto: {
      color: paletas.claro.perigo,
      fontSize: 16,
      fontWeight: '700'
    },
    sair: {
      width: '47%',
      minHeight: 50,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 14,
      backgroundColor: paletas.claro.primaria,
      justifyContent: 'center',
      alignItems: 'center'
    },
    sairTexto: {
      color: paletas.claro.sobrePrimaria,
      fontSize: 16,
      fontWeight: '700'
    }
  });

  // recuperarSenha
  const estilosRecuperarSenhaClaro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.claro.fundo,
      justifyContent: 'center',
      paddingHorizontal: 24
    },
    conteudo: {
      width: '100%',
      alignItems: 'center'
    },
    descricao: {
      color: paletas.claro.textoSecundario,
      fontSize: 15,
      textAlign: 'center',
      marginBottom: 30,
      lineHeight: 22
    },
    campoRecipiente1: {
      width: '100%',
      marginBottom: 20
    },
    campo: {
      width: '100%',
      minHeight: 55,
      backgroundColor: paletas.claro.superficie,
      borderRadius: 12,
      paddingHorizontal: 15,
      fontSize: 16,
      color: paletas.claro.textoPrincipal,
      marginTop: 25
    },
    botao: {
      width: '100%',
      height: 45,
      backgroundColor: paletas.claro.primaria,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 10
    },
    botaoTexto: {
      color: paletas.claro.sobrePrimaria,
      fontSize: 15,
      fontWeight: 'bold'
    },
    voltar: {
      color: paletas.claro.textoPrincipal,
      fontSize: 16,
      marginTop: 20,
      textDecorationLine: 'underline'
    },
    erro: {
      color: paletas.claro.perigo,
      fontSize: 13,
      marginTop: 8
    }
  });

  // sobreApp
  const estilosSobreAppClaro = StyleSheet.create({
    recipiente: {
      flex: 1,
      backgroundColor: paletas.claro.fundo,
      alignItems: 'stretch',
      paddingHorizontal: 10
    },
    mainCartao: {
      backgroundColor: paletas.claro.superficie,
      marginHorizontal: 18,
      marginTop: 10,
      borderRadius: 16,
      paddingVertical: 24,
      paddingHorizontal: 20,
      alignItems: 'center',
      marginBottom: 18,
      borderWidth: 1,
      borderColor: paletas.claro.borda
    },
    appNome: {
      color: paletas.claro.textoPrincipal,
      fontSize: 28,
      fontWeight: '600'
    },
    featuresCartao: {
      backgroundColor: paletas.claro.featuresCard,
      marginHorizontal: 18,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: paletas.claro.borda,
      padding: 16,
      marginBottom: 18
    },
    featuresTitulo: {
      color: paletas.claro.textoPrincipal,
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 12
    },
    destaqueLinha: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 14
    },
    destaqueIcone: {
      width: 48,
      height: 48,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12
    },
    destaqueTexts: {
      flex: 1
    },
    destaqueTitulo: {
      color: paletas.claro.textoPrincipal,
      fontSize: 15,
      fontWeight: '700'
    },
    destaqueTexto: {
      color: paletas.claro.textoSecundario,
      fontSize: 13,
      marginTop: 4
    },
    informacoesCartao: {
      backgroundColor: paletas.claro.superficie,
      marginHorizontal: 18,
      borderRadius: 14,
      padding: 14,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: paletas.claro.borda
    },
    informacoesTitulo: {
      color: paletas.claro.textoPrincipal,
      fontSize: 16,
      fontWeight: '700',
      marginBottom: 6
    },
    informacoesTexto: {
      color: paletas.claro.textoSecundario,
      fontSize: 13
    },
    contatoCartao: {
      backgroundColor: paletas.claro.superficie,
      marginHorizontal: 18,
      borderRadius: 14,
      padding: 14,
      marginBottom: 18,
      borderWidth: 1,
      borderColor: paletas.claro.borda,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    contatoEsquerda: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center'
    },
    contatoTexto: {
      flexShrink: 1,
      color: paletas.claro.textoPrincipal,
      fontSize: 15,
      marginLeft: 10
    },
    rodape: {
      alignItems: 'center',
      marginTop: 10,
      marginBottom: 30
    },
    rodapeApp: {
      color: paletas.claro.textoSecundario,
      fontSize: 14,
      marginBottom: 6
    },
    rodapeCopy: {
      color: paletas.claro.textoSecundario,
      fontSize: 12
    }
  });
  const estilosTecladoClaro = StyleSheet.create({
    autenticacaoRolagemConteudo: {
      flexGrow: 1,
      justifyContent: 'flex-start',
      paddingTop: 24,
      paddingBottom: 48
    },
    autenticacaoFormulario: {
      width: '100%',
      flexShrink: 0
    },
    desvioArea: {
      flex: 1
    },
    centralizadoRolagemConteudo: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingVertical: 24,
      paddingBottom: 48
    },
    rolagemConteudo: {
      flexGrow: 1,
      paddingBottom: 120
    },
    modalRolagemConteudo: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingVertical: 24
    }
  });
  const estilosCompartilhadosClaro = StyleSheet.create({
    erroTexto: {
      color: paletas.claro.perigo,
      fontSize: 14,
      marginVertical: 10,
      textAlign: 'center'
    },
    flexivel: {
      flexDirection: 'column',
      minWidth: 0,
      flex: 1
    },
    espacamentoInferior120: {
      paddingBottom: 120
    },
    espacamentoInferior130: {
      paddingBottom: 130
    },
    espacamentoInferior150: {
      paddingBottom: 150
    },
    linhaCentralizado: {
      flexDirection: 'row',
      alignItems: 'center'
    },
    telaCabecalhoLinha: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between'
    },
    entradaLogo: {
      flexShrink: 0,
      alignSelf: 'center',
      width: 150,
      height: 150,
      marginBottom: 24
    },
    suaveLegenda: {
      color: paletas.claro.textoSuave,
      fontSize: 12
    },
    textoAlinhamentoDireita: {
      textAlign: 'right'
    },
    positivoTexto: {
      color: paletas.claro.sucesso
    },
    negativoTexto: {
      color: paletas.claro.perigo
    },
    destaqueRoxo: {
      backgroundColor: paletas.claro.destaqueRoxo
    },
    destaqueAzul: {
      backgroundColor: paletas.claro.destaqueAzul
    },
    destaqueVioleta: {
      backgroundColor: paletas.claro.destaqueVioleta
    },
    destaqueVermelho: {
      backgroundColor: paletas.claro.destaqueVermelho
    }
  });
  const opcoesTelasNavegacaoClaro = {
    headerShown: false,
    headerStyle: {
      backgroundColor: paletas.claro.fundo
    },
    headerTintColor: paletas.claro.textoPrincipal,
    headerTitleStyle: {
      fontWeight: '600'
    },
    contentStyle: {
      backgroundColor: paletas.claro.fundo
    }
  };
const estilosAppClaro = {
  cores: paletas.claro,
  gradientes: gradientesClaro,
  estilosBarraNavegacao: estilosBarraNavegacaoClaro,
  estilosBoasVindas: estilosBoasVindasClaro,
  estilosCadastro: estilosCadastroClaro,
  estilosCentralAjuda: estilosCentralAjudaClaro,
  estilosConfiguracoes: estilosConfiguracoesClaro,
  estilosCriarSenha: estilosCriarSenhaClaro,
  estilosPainel: estilosPainelClaro,
  estilosFluxoFinanceiro: estilosFluxoFinanceiroClaro,
  estilosInicio: estilosInicioClaro,
  estilosLogin: estilosLoginClaro,
  estilosMetas: estilosMetasClaro,
  estilosMeuCadastro: estilosMeuCadastroClaro,
  estilosNotificacoes: estilosNotificacoesClaro,
  estilosNovaDespesa: estilosNovaDespesaClaro,
  estilosNovaReceita: estilosNovaReceitaClaro,
  estilosNovaSenha: estilosNovaSenhaClaro,
  estilosPerfil: estilosPerfilClaro,
  estilosRecuperarSenha: estilosRecuperarSenhaClaro,
  estilosSobreApp: estilosSobreAppClaro,
  estilosTeclado: estilosTecladoClaro,
  estilosCompartilhados: estilosCompartilhadosClaro,
  opcoesTelasNavegacao: opcoesTelasNavegacaoClaro,
};
export function useEstilosApp() {
  const { tema } = useTema();
  return tema === 'claro' ? estilosAppClaro : estilosAppEscuro;
}

// Construção central dos estilos React Native compartilhados para os dois temas.
