import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { paletas } from '../../tema/paletas';
import Icon from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import BarraNavegacao from "../../componentes/BarraNavegacao";
import CartaoPainel from "../../componentes/CartaoPainel";
import { TelaAnimada } from "../../componentes/TelaAnimada";
import VisaoFinanceira from "../../componentes/VisaoFinanceira";
import { useEstilosTema } from "../../contextos/ContextoTema";
import { useEstilosApp } from "../../style/style";
import { useResumoFinanceiro } from "../../ganchos/useResumoFinanceiro";
import { exportarDashboard } from "../../servicos/relatorio";
import { formatarReais } from "../../servicos/financeiro";

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const rotuloMes = periodo => `${MESES[Number(periodo.slice(5, 7)) - 1]}/${periodo.slice(2, 4)}`;

const formatarValorEixo = valor => {
  if (!Number.isFinite(valor) || valor <= 0) return '0';
  if (valor >= 1000000) return `${(valor / 1000000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mi`;
  if (valor >= 1000) return `${(valor / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil`;
  return valor.toLocaleString('pt-BR', { maximumFractionDigits: 0 });
};

function obterMaximoGrafico(historico) {
  const maiorValor = Math.max(1, ...historico.flatMap(item => [Number(item.receitas) || 0, Number(item.despesas) || 0]));
  const potencia = 10 ** Math.floor(Math.log10(maiorValor));
  const normalizado = maiorValor / potencia;
  const passo = normalizado <= 2 ? 2 : normalizado <= 5 ? 5 : 10;
  return Math.ceil(maiorValor / (passo * potencia)) * (passo * potencia);
}

function GraficoReceitasDespesas({ historico, cores, estilos, selecionado, aoSelecionar }) {
  const rolagemGrafico = useRef(null);
  const [larguraPlotagem, setLarguraPlotagem] = useState(0);
  const larguraConteudo = Math.max(larguraPlotagem, historico.length * 72);
  const maximo = obterMaximoGrafico(historico);
  const niveis = [1, 0.67, 0.33, 0];
  useEffect(() => {
    rolagemGrafico.current?.scrollToEnd({ animated: false });
  }, [historico.length, larguraPlotagem]);
  return <>
    <View accessibilityLabel="Gráfico de barras comparando receitas e despesas por mês. Deslize para consultar os meses anteriores." style={estilos.areaGrafico}>
    <View style={estilos.eixoGrafico}>
      {niveis.map(nivel => <Text key={nivel} style={estilos.rotuloEixo}>{formatarValorEixo(maximo * nivel)}</Text>)}
    </View>
    <ScrollView
      ref={rolagemGrafico}
      horizontal
      nestedScrollEnabled
      showsHorizontalScrollIndicator={false}
      onLayout={evento => setLarguraPlotagem(evento.nativeEvent.layout.width)}
      contentContainerStyle={{ width: larguraConteudo, height: 182 }}
      style={estilos.rolagemGrafico}
    >
      <View style={[estilos.areaPlotagem, { width: larguraConteudo }]}>
      <View pointerEvents="none" style={estilos.linhasGrafico}>
        {niveis.map(nivel => <View key={nivel} style={estilos.linhaGrafico} />)}
      </View>
      <View style={[estilos.barrasLinha, { width: larguraConteudo }]}>
        {historico.map(item => {
          const receitas = Number(item.receitas) || 0;
          const despesas = Number(item.despesas) || 0;
          const ativo = selecionado?.periodo === item.periodo;
            return <Pressable key={item.periodo} accessibilityRole="button" accessibilityLabel={`${rotuloMes(item.periodo)}. Receitas ${formatarReais(receitas)}. Despesas ${formatarReais(despesas)}.`} accessibilityState={{ selected: ativo }} onPress={() => aoSelecionar(item)} style={[estilos.grupoMes, ativo && estilos.grupoSelecionado]}>
            <View style={estilos.parBarras}>
              <View style={[estilos.barra, { height: `${receitas ? Math.max(3, receitas / maximo * 100) : 0}%`, minHeight: receitas ? 4 : 0, backgroundColor: cores.sucesso + 'D9' }]} />
              <View style={[estilos.barra, { height: `${despesas ? Math.max(3, despesas / maximo * 100) : 0}%`, minHeight: despesas ? 4 : 0, backgroundColor: cores.perigo + 'D9' }]} />
            </View>
              <View style={estilos.rotuloMesBloco}>
                <Text style={[estilos.rotuloMes, ativo && estilos.rotuloMesAtivo]}>{MESES[Number(item.periodo.slice(5, 7)) - 1]}{historico.length <= 12 ? `\n${item.periodo.slice(2, 4)}` : ''}</Text>
                <View style={[estilos.marcadorMes, ativo && estilos.marcadorMesAtivo]} />
              </View>
          </Pressable>;
        })}
      </View>
      </View>
    </ScrollView>
    </View>
    {larguraPlotagem > 0 && larguraConteudo > larguraPlotagem ? <Text style={estilos.dicaRolagem}>Deslize o gráfico para ver os meses anteriores</Text> : null}
  </>;
}

export default function Painel() {
  const { cores, estilosPainel: estilos, estilosCompartilhados } = useEstilosApp();
  const estilosPagina = useEstilosTema(estilosPorTema);
  const { width: largura, fontScale } = useWindowDimensions();
  const { dados, erro, carregando, recarregar } = useResumoFinanceiro();
  const [exportando, setExportando] = useState(false);
  const [erroExportacao, setErroExportacao] = useState('');
  const historicoCompleto = (dados.historico || []).slice(-12);
  const [periodoGrafico, setPeriodoGrafico] = useState(6);
  const historico = historicoCompleto.slice(-periodoGrafico);
  const temDadosGrafico = historico.some(item => Number(item.receitas) > 0 || Number(item.despesas) > 0);
  const [periodoSelecionado, setPeriodoSelecionado] = useState(null);
  const mesSelecionado = historico.find(item => item.periodo === periodoSelecionado) || historico[historico.length - 1] || null;
  const atual = dados.atual || { totalReceitas: 0, totalDespesas: 0, saldo: 0 };
  const taxaEconomia = Number(atual.totalReceitas) > 0 ? Number(atual.saldo) / Number(atual.totalReceitas) * 100 : null;
  const percentualAnterior = dados.variacaoDespesas?.percentual;
  const mudancaDespesas = percentualAnterior == null ? null : Number(percentualAnterior);
  const progressoMeta = Number(dados.meta?.objetivo) > 0 ? Math.min(100, Math.max(0, (Number(dados.meta.atual) || 0) / Number(dados.meta.objetivo) * 100)) : 0;
  const duasColunas = largura >= 700 && fontScale <= 1.3;

  const indiceMesSelecionado = mesSelecionado ? historico.findIndex(item => item.periodo === mesSelecionado.periodo) : -1;
  const mesAnterior = indiceMesSelecionado > 0 ? historico[indiceMesSelecionado - 1] : null;
  const resultadoSelecionado = Number(mesSelecionado?.saldo) || 0;
  const variacaoResultado = mesAnterior ? resultadoSelecionado - (Number(mesAnterior.saldo) || 0) : null;
  const despesasSelecionadas = Number(mesSelecionado?.despesas) || 0;
  const receitasSelecionadas = Number(mesSelecionado?.receitas) || 0;
  const despesasAnteriores = mesAnterior ? Number(mesAnterior.despesas) || 0 : null;
  const receitasAnteriores = mesAnterior ? Number(mesAnterior.receitas) || 0 : null;
  const variacaoReceitas = receitasAnteriores > 0 ? ((receitasSelecionadas - receitasAnteriores) / receitasAnteriores) * 100 : null;
  const variacaoDespesas = despesasAnteriores > 0 ? ((despesasSelecionadas - despesasAnteriores) / despesasAnteriores) * 100 : null;

  async function exportar(tipo = 'completo') {
    if (exportando) return;
    setExportando(true);
    setErroExportacao('');
    try {
      await exportarDashboard(tipo, dados);
    } catch (falha) {
      setErroExportacao(falha.message || 'Não foi possível gerar o PDF.');
    } finally {
      setExportando(false);
    }
  }

  return (
    <TelaAnimada style={estilos.recipiente} atraso={60}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          estilosCompartilhados.espacamentoInferior120,
          { paddingHorizontal: 16 },
        ]}
      >
        {carregando ? (
          <ActivityIndicator
            accessibilityLabel="Carregando painel financeiro"
            color={cores.primaria}
          />
        ) : erro ? (
          <View>
            <Text style={estilosCompartilhados.erroTexto}>{erro}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={recarregar}
              style={{ minHeight: 44, justifyContent: 'center' }}
            >
              <Text style={{ color: cores.textoLink }}>Tentar novamente</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 8, marginBottom: 14 }}>
              <Text style={{ color: cores.textoSecundario, fontSize: 13, flex: 1 }}>
                {dados.dataReferencia ? `Atualizado até ${dados.dataReferencia.slice(8, 10)}/${dados.dataReferencia.slice(5, 7)}/${dados.dataReferencia.slice(0, 4)}` : 'Acompanhamento financeiro do mês'}
              </Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Baixar o dashboard completo em PDF" disabled={exportando} onPress={() => exportar('completo')} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 14, borderRadius: 14, backgroundColor: cores.primaria }}>
                <Icon name={exportando ? 'hourglass-empty' : 'file-download'} size={18} color={cores.sobrePrimaria} />
                <Text style={{ color: cores.sobrePrimaria, fontSize: 13, fontWeight: '700' }}>{exportando ? 'Preparando…' : 'Baixar dashboard'}</Text>
              </Pressable>
            </View>
            {erroExportacao ? <Text accessibilityRole="alert" style={estilosCompartilhados.erroTexto}>{erroExportacao}</Text> : null}
            <CartaoPainel style={estilosPagina.cartaoGrafico}>
              <View style={estilosPagina.cabecalhoCard}>
                <View style={estilosPagina.titulosCard}>
                  <Text accessibilityRole="header" style={estilosPagina.tituloCard}>Receitas e despesas</Text>
                  <Text style={estilosPagina.legenda}>Comparativo mensal · últimos {periodoGrafico} meses</Text>
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel="Baixar PDF de receitas e despesas" disabled={exportando} onPress={() => exportar('comparativo')} style={estilosPagina.botaoBaixar}>
                  <Icon name={exportando ? 'hourglass-empty' : 'file-download'} size={19} color={cores.primaria} />
                </Pressable>
              </View>
              <View accessibilityRole="radiogroup" accessibilityLabel="Período do gráfico" style={estilosPagina.filtrosPeriodo}>
                {[3, 6, 12].map(periodo => {
                  const ativo = periodoGrafico === periodo;
                  return <Pressable key={periodo} accessibilityRole="radio" accessibilityState={{ checked: ativo }} onPress={() => { setPeriodoGrafico(periodo); setPeriodoSelecionado(null); }} style={[estilosPagina.filtroPeriodo, ativo && estilosPagina.filtroPeriodoAtivo]}>
                    <Text style={[estilosPagina.filtroPeriodoTexto, ativo && estilosPagina.filtroPeriodoTextoAtivo]}>{periodo} meses</Text>
                  </Pressable>;
                })}
              </View>
              {historico.length && temDadosGrafico ? <>
                <GraficoReceitasDespesas historico={historico} cores={cores} estilos={estilosPagina} selecionado={mesSelecionado} aoSelecionar={item => setPeriodoSelecionado(item.periodo)} />
                <View style={estilosPagina.legendaGrafico}>
                  <View style={estilosPagina.itemLegenda}><View style={[estilosPagina.pontoLegenda, { backgroundColor: cores.sucesso }]} /><Text style={estilosPagina.legenda}>Receitas</Text></View>
                  <View style={estilosPagina.itemLegenda}><View style={[estilosPagina.pontoLegenda, { backgroundColor: cores.perigo }]} /><Text style={estilosPagina.legenda}>Despesas</Text></View>
                  <Text style={estilosPagina.legenda}>R$ · valores realizados</Text>
                </View>
                <View style={estilosPagina.resumoSelecionado}>
                  <View style={{ flex: 1 }}>
                    <Text style={estilosPagina.mesDetalhe}>Mês selecionado</Text>
                    <Text style={estilosPagina.mesTitulo}>{mesSelecionado ? rotuloMes(mesSelecionado.periodo) : 'Valores do mês'}</Text>
                  </View>
                  <View style={[estilosPagina.seloResultado, { backgroundColor: resultadoSelecionado >= 0 ? cores.sucesso + '18' : cores.perigo + '18' }]}>
                    <Icon name={resultadoSelecionado >= 0 ? 'trending-up' : 'trending-down'} size={16} color={resultadoSelecionado >= 0 ? cores.sucesso : cores.perigo} />
                    <Text style={{ color: resultadoSelecionado >= 0 ? cores.sucesso : cores.perigo, fontSize: 12, fontWeight: '800' }}>{resultadoSelecionado >= 0 ? 'Saldo positivo' : 'Saldo negativo'}</Text>
                  </View>
                </View>
                <View style={estilosPagina.totalizadores}>
                  <View style={estilosPagina.totalizador}><Text style={estilosPagina.legenda}>Receitas</Text><Text style={[estilosPagina.valorTotal, { color: cores.sucesso }]}>{formatarReais(receitasSelecionadas)}</Text></View>
                  <View style={estilosPagina.totalizador}><Text style={estilosPagina.legenda}>Despesas</Text><Text style={[estilosPagina.valorTotal, { color: cores.perigo }]}>{formatarReais(despesasSelecionadas)}</Text></View>
                  <View style={estilosPagina.totalizador}><Text style={estilosPagina.legenda}>Resultado</Text><Text style={[estilosPagina.valorTotal, { color: resultadoSelecionado >= 0 ? cores.sucesso : cores.perigo }]}>{formatarReais(resultadoSelecionado)}</Text></View>
                </View>
                {mesAnterior ? <View style={estilosPagina.comparativoMes}>
                  <Text style={estilosPagina.comparativoTitulo}>Em relação a {rotuloMes(mesAnterior.periodo)}</Text>
                  <View style={estilosPagina.comparativoLinhas}>
                    <View style={estilosPagina.comparativoItem}><Icon name="south" size={15} color={variacaoReceitas != null && variacaoReceitas >= 0 ? cores.sucesso : cores.perigo} /><Text style={estilosPagina.legenda}>Receitas</Text><Text style={[estilosPagina.comparativoValor, { color: variacaoReceitas == null ? cores.textoSecundario : variacaoReceitas >= 0 ? cores.sucesso : cores.perigo }]}>{variacaoReceitas == null ? '—' : `${variacaoReceitas >= 0 ? '+' : ''}${variacaoReceitas.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`}</Text></View>
                    <View style={estilosPagina.comparativoItem}><Icon name="north" size={15} color={variacaoDespesas != null && variacaoDespesas <= 0 ? cores.sucesso : cores.perigo} /><Text style={estilosPagina.legenda}>Despesas</Text><Text style={[estilosPagina.comparativoValor, { color: variacaoDespesas == null ? cores.textoSecundario : variacaoDespesas <= 0 ? cores.sucesso : cores.perigo }]}>{variacaoDespesas == null ? '—' : `${variacaoDespesas >= 0 ? '+' : ''}${variacaoDespesas.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`}</Text></View>
                    <View style={estilosPagina.comparativoItem}><Icon name="account-tree" size={15} color={variacaoResultado != null && variacaoResultado >= 0 ? cores.sucesso : cores.perigo} /><Text style={estilosPagina.legenda}>Resultado</Text><Text style={[estilosPagina.comparativoValor, { color: variacaoResultado == null ? cores.textoSecundario : variacaoResultado >= 0 ? cores.sucesso : cores.perigo }]}>{variacaoResultado == null ? '—' : `${variacaoResultado >= 0 ? '+' : ''}${formatarReais(variacaoResultado)}`}</Text></View>
                  </View>
                </View> : null}
              </> : <Text style={estilosPagina.vazio}>Ainda não há movimentações para comparar.</Text>}
            </CartaoPainel>

            <View style={[estilosPagina.grade, duasColunas && estilosPagina.duasColunas]}>
              <CartaoPainel style={[estilosPagina.cartaoInfo, duasColunas && estilosPagina.flexColuna]}>
                <View style={estilosPagina.cabecalhoCard}>
                  <View style={estilosPagina.titulosCard}>
                    <Text accessibilityRole="header" style={estilosPagina.tituloCard}>Progresso da meta</Text>
                    <Text style={estilosPagina.legenda}>{dados.meta?.nome || 'Acompanhe uma meta financeira'}</Text>
                  </View>
                  <Pressable accessibilityRole="button" accessibilityLabel="Baixar PDF do progresso da meta" disabled={exportando} onPress={() => exportar('meta')} style={estilosPagina.botaoBaixar}>
                    <Icon name={exportando ? 'hourglass-empty' : 'file-download'} size={19} color={cores.primaria} />
                  </Pressable>
                </View>
                {Number(dados.meta?.objetivo) > 0 ? <>
                  <View style={estilosPagina.metaValores}><Text style={estilosPagina.valorMeta}>{formatarReais(dados.meta.atual)}</Text><Text style={estilosPagina.metaObjetivo}>de {formatarReais(dados.meta.objetivo)}</Text></View>
                  <View style={estilosPagina.trilho}><View style={[estilosPagina.preenchimento, { width: `${progressoMeta}%`, backgroundColor: cores.primaria }]} /></View>
                  <View style={estilosPagina.metaRodape}><Text style={estilosPagina.legenda}>{progressoMeta.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% concluído</Text><Pressable accessibilityRole="button" onPress={() => router.push('/metas')}><Text style={estilosPagina.link}>Ver meta</Text></Pressable></View>
                </> : <Pressable accessibilityRole="button" onPress={() => router.push('/metas')} style={estilosPagina.criarMeta}>
                  <View style={estilosPagina.iconeAcao}><Icon name="flag" size={20} color={cores.primaria} /></View>
                  <Text style={estilosPagina.textoAcao}>Criar uma meta para acompanhar seu progresso</Text>
                  <Icon name="arrow-forward" size={18} color={cores.primaria} />
                </Pressable>}
              </CartaoPainel>

              <CartaoPainel style={[estilosPagina.cartaoInfo, duasColunas && estilosPagina.flexColuna]}>
                <View style={estilosPagina.cabecalhoCard}>
                  <View style={estilosPagina.titulosCard}>
                    <Text accessibilityRole="header" style={estilosPagina.tituloCard}>Leituras do mês</Text>
                    <Text style={estilosPagina.legenda}>O que os números mostram</Text>
                  </View>
                  <Pressable accessibilityRole="button" accessibilityLabel="Baixar PDF das leituras do mês" disabled={exportando} onPress={() => exportar('indicadores')} style={estilosPagina.botaoBaixar}>
                    <Icon name={exportando ? 'hourglass-empty' : 'file-download'} size={19} color={cores.primaria} />
                  </Pressable>
                </View>
                <View style={estilosPagina.leituraLinha}>
                  <View style={[estilosPagina.iconeLeitura, { backgroundColor: cores.sucesso + '18' }]}><Icon name="savings" size={20} color={cores.sucesso} /></View>
                  <View style={estilosPagina.leituraTexto}>
                    <Text style={estilosPagina.rotuloLeitura}>Taxa de economia</Text>
                    <View style={estilosPagina.valorLeituraLinha}><Text style={estilosPagina.valorLeitura}>{taxaEconomia === null ? '—' : `${taxaEconomia.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`}</Text><View style={[estilosPagina.selo, { backgroundColor: cores.sucesso + '18' }]}><Text style={[estilosPagina.textoSelo, { color: cores.sucesso }]}>{taxaEconomia === null ? 'Sem receitas' : taxaEconomia >= 20 ? 'Boa reserva' : taxaEconomia > 0 ? 'Saldo positivo' : 'Atenção'}</Text></View></View>
                    <Text style={estilosPagina.legenda}>Quanto da receita restou após as despesas.</Text>
                  </View>
                </View>
                <View style={estilosPagina.divisor} />
                <View style={estilosPagina.leituraLinha}>
                  <View style={[estilosPagina.iconeLeitura, { backgroundColor: cores.primaria + '18' }]}><Icon name="compare-arrows" size={20} color={cores.primaria} /></View>
                  <View style={estilosPagina.leituraTexto}>
                    <Text style={estilosPagina.rotuloLeitura}>Despesas vs. mesmo período do mês anterior</Text>
                    <View style={estilosPagina.valorLeituraLinha}><Text style={estilosPagina.valorLeitura}>{Number.isFinite(mudancaDespesas) ? `${mudancaDespesas > 0 ? '+' : ''}${mudancaDespesas.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%` : '—'}</Text><View style={[estilosPagina.selo, { backgroundColor: mudancaDespesas != null && mudancaDespesas <= 0 ? cores.sucesso + '18' : cores.perigo + '18' }]}><Text style={[estilosPagina.textoSelo, { color: mudancaDespesas != null && mudancaDespesas <= 0 ? cores.sucesso : cores.perigo }]}>{mudancaDespesas == null ? 'Sem comparação' : mudancaDespesas > 0 ? 'Subiram' : mudancaDespesas < 0 ? 'Diminuíram' : 'Estáveis'}</Text></View></View>
                    <Text style={estilosPagina.legenda}>{mudancaDespesas == null ? 'Ainda não há despesas no período anterior para comparar.' : mudancaDespesas > 0 ? 'Os gastos aumentaram em relação ao mesmo período do mês anterior.' : mudancaDespesas < 0 ? 'Os gastos diminuíram em relação ao mesmo período do mês anterior.' : 'Os gastos ficaram no mesmo nível do período anterior.'}</Text>
                  </View>
                </View>
              </CartaoPainel>
            </View>

            <VisaoFinanceira dados={dados} aoExportar={exportar} exportando={exportando} />
          </>
        )}
      </ScrollView>
      <BarraNavegacao />
    </TelaAnimada>
  );
}

const estilosPorTema = {
  escuro: StyleSheet.create({
  cartaoGrafico: { marginTop: 8 },
  cartaoInfo: { minWidth: 0 },
  flexColuna: { flex: 1 },
  grade: { gap: 16, marginTop: 16 },
  duasColunas: { flexDirection: 'row', alignItems: 'stretch' },
  cabecalhoCard: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 14 },
  titulosCard: { flex: 1, gap: 3 },
  tituloCard: { color: paletas.escuro.textoPrincipal, fontSize: 17, lineHeight: 23, fontWeight: '700' },
  legenda: { color: paletas.escuro.textoSecundario, fontSize: 12, lineHeight: 18 },
  botaoBaixar: { width: 38, height: 38, borderRadius: 13, borderWidth: 1, borderColor: paletas.escuro.borda, alignItems: 'center', justifyContent: 'center' },
  filtrosPeriodo: { flexDirection: 'row', alignSelf: 'flex-start', gap: 6, padding: 4, borderRadius: 12, backgroundColor: paletas.escuro.superficieElevada, marginTop: -2, marginBottom: 10 },
  filtroPeriodo: { minHeight: 34, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 9 },
  filtroPeriodoAtivo: { backgroundColor: paletas.escuro.primaria },
  filtroPeriodoTexto: { color: paletas.escuro.textoSecundario, fontSize: 12, fontWeight: '600' },
  filtroPeriodoTextoAtivo: { color: paletas.escuro.sobrePrimaria },
  areaGrafico: { height: 182, flexDirection: 'row', marginTop: 2 },
  eixoGrafico: { width: 48, height: 146, justifyContent: 'space-between', alignItems: 'flex-end', paddingRight: 8, paddingTop: 5 },
  rotuloEixo: { color: paletas.escuro.textoSecundario, fontSize: 9, lineHeight: 11, textAlign: 'right' },
  rolagemGrafico: { flex: 1, height: 182 },
  areaPlotagem: { height: 182, position: 'relative' },
  linhasGrafico: { position: 'absolute', left: 0, right: 0, top: 5, height: 141, justifyContent: 'space-between' },
  linhaGrafico: { height: 1, backgroundColor: paletas.escuro.divisor, opacity: 0.75 },
  barrasLinha: { height: 182, flexDirection: 'row', alignItems: 'stretch', justifyContent: 'space-around' },
  grupoMes: { flex: 1, minWidth: 72, alignItems: 'center', justifyContent: 'flex-end', gap: 5, borderRadius: 8, paddingTop: 4 },
  grupoSelecionado: { WckgroundColor: paletas.escuro.primaria + '0D' },
  parBarras: { height: 146, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 5 },
  barra: { width: 9, maxHeight: '100%', borderTopLeftRadius: 6, borderTopRightRadius: 6 },
  rotuloMesBloco: { height: 28, alignItems: 'center', justifyContent: 'center', gap: 2 },
  rotuloMes: { color: paletas.escuro.textoSecundario, fontSize: 9, lineHeight: 11, textAlign: 'center' },
  rotuloMesAtivo: { color: paletas.escuro.primaria, fontWeight: '800' },
  marcadorMes: { width: 16, height: 2, borderRadius: 2, backgroundColor: 'transparent' },
  marcadorMesAtivo: { backgroundColor: paletas.escuro.primaria },
  dicaRolagem: { color: paletas.escuro.textoSecundario, fontSize: 10, lineHeight: 15, marginTop: 2 },
  legendaGrafico: { flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginTop: 8 },
  itemLegenda: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pontoLegenda: { width: 8, height: 8, borderRadius: 4 },
  mesDetalhe: { color: paletas.escuro.textoSecundario, fontSize: 11 },
  totalizadores: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 12 },
  totalizador: { flex: 1, minWidth: 100, gap: 3, padding: 10, borderRadius: 10, backgroundColor: paletas.escuro.superficieElevada },
  valorTotal: { fontSize: 16, fontWeight: '800' },
  vazio: { marginVertical: 16, color: paletas.escuro.textoSecundario, fontSize: 14, lineHeight: 21 },
  metaValores: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 7, marginTop: 4, marginBottom: 13 },
  valorMeta: { color: paletas.escuro.textoPrincipal, fontSize: 22, fontWeight: '800' },
  metaObjetivo: { color: paletas.escuro.textoSecundario, fontSize: 13 },
  trilho: { height: 10, borderRadius: 6, backgroundColor: paletas.escuro.superficieElevada, overflow: 'hidden' },
  preenchimento: { height: '100%', borderRadius: 6 },
  metaRodape: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  link: { color: paletas.escuro.textoLink, fontSize: 13, fontWeight: '700' },
  criarMeta: { minHeight: 90, flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconeAcao: { width: 42, height: 42, borderRadius: 14, backgroundColor: paletas.escuro.primariaSuave, alignItems: 'center', justifyContent: 'center' },
  textoAcao: { flex: 1, color: paletas.escuro.textoPrincipal, fontSize: 14, lineHeight: 20, fontWeight: '600' },
  leituraLinha: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 5 },
  iconeLeitura: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  leituraTexto: { flex: 1, gap: 5 },
  rotuloLeitura: { color: paletas.escuro.textoSecundario, fontSize: 12, fontWeight: '600' },
  valorLeituraLinha: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 9 },
  valorLeitura: { color: paletas.escuro.textoPrincipal, fontSize: 20, fontWeight: '800' },
  selo: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  textoSelo: { fontSize: 10, fontWeight: '700' },
  divisor: { height: 1, backgroundColor: paletas.escuro.divisor, marginVertical: 12 },
  resumoSelecionado: { padding: 16, borderRadius: 12, backgroundColor: paletas.escuro.superficieElevada, marginTop: 16 },
  mesTitulo: { color: paletas.escuro.textoPrincipal, fontSize: 18, lineHeight: 24, fontWeight: '700' },
  seloResultado: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999 },
  comparativoMes: { marginTop: 14, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: paletas.escuro.borda },
  comparativoTitulo: { color: paletas.escuro.textoPrincipal, fontSize: 12, fontWeight: '700', marginBottom: 9 },
  comparativoLinhas: { flexDirection: 'row', gap: 8 },
  comparativoItem: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 4, rowGap: 2 },
  comparativoValor: { width: '100%', fontSize: 13, lineHeight: 18, fontWeight: '800', paddingLeft: 19 },
  }),
  claro: StyleSheet.create({
  cartaoGrafico: { marginTop: 8 },
  cartaoInfo: { minWidth: 0 },
  flexColuna: { flex: 1 },
  grade: { gap: 16, marginTop: 16 },
  duasColunas: { flexDirection: 'row', alignItems: 'stretch' },
  cabecalhoCard: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 14 },
  titulosCard: { flex: 1, gap: 3 },
  tituloCard: { color: paletas.claro.textoPrincipal, fontSize: 17, lineHeight: 23, fontWeight: '700' },
  legenda: { color: paletas.claro.textoSecundario, fontSize: 12, lineHeight: 18 },
  botaoBaixar: { width: 38, height: 38, borderRadius: 13, borderWidth: 1, borderColor: paletas.claro.borda, alignItems: 'center', justifyContent: 'center' },
  filtrosPeriodo: { flexDirection: 'row', alignSelf: 'flex-start', gap: 6, padding: 4, borderRadius: 12, backgroundColor: paletas.claro.superficieElevada, marginTop: -2, marginBottom: 10 },
  filtroPeriodo: { minHeight: 34, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 9 },
  filtroPeriodoAtivo: { backgroundColor: paletas.claro.primaria },
  filtroPeriodoTexto: { color: paletas.claro.textoSecundario, fontSize: 12, fontWeight: '600' },
  filtroPeriodoTextoAtivo: { color: paletas.claro.sobrePrimaria },
  areaGrafico: { height: 182, flexDirection: 'row', marginTop: 2 },
  eixoGrafico: { width: 48, height: 146, justifyContent: 'space-between', alignItems: 'flex-end', paddingRight: 8, paddingTop: 5 },
  rotuloEixo: { color: paletas.claro.textoSecundario, fontSize: 9, lineHeight: 11, textAlign: 'right' },
  rolagemGrafico: { flex: 1, height: 182 },
  areaPlotagem: { height: 182, position: 'relative' },
  linhasGrafico: { position: 'absolute', left: 0, right: 0, top: 5, height: 141, justifyContent: 'space-between' },
  linhaGrafico: { height: 1, backgroundColor: paletas.claro.divisor, opacity: 0.75 },
  barrasLinha: { height: 182, flexDirection: 'row', alignItems: 'stretch', justifyContent: 'space-around' },
  grupoMes: { flex: 1, minWidth: 72, alignItems: 'center', justifyContent: 'flex-end', gap: 5, borderRadius: 8, paddingTop: 4 },
  grupoSelecionado: { backgroundColor: paletas.claro.primaria + '0D' },
  parBarras: { height: 146, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 5 },
  barra: { width: 9, maxHeight: '100%', borderTopLeftRadius: 6, borderTopRightRadius: 6 },
  rotuloMesBloco: { height: 28, alignItems: 'center', justifyContent: 'center', gap: 2 },
  rotuloMes: { color: paletas.claro.textoSecundario, fontSize: 9, lineHeight: 11, textAlign: 'center' },
  rotuloMesAtivo: { color: paletas.claro.primaria, fontWeight: '800' },
  marcadorMes: { width: 16, height: 2, borderRadius: 2, backgroundColor: 'transparent' },
  marcadorMesAtivo: { backgroundColor: paletas.claro.primaria },
  dicaRolagem: { color: paletas.claro.textoSecundario, fontSize: 10, lineHeight: 15, marginTop: 2 },
  legendaGrafico: { flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginTop: 8 },
  itemLegenda: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pontoLegenda: { width: 8, height: 8, borderRadius: 4 },
  mesDetalhe: { color: paletas.claro.textoSecundario, fontSize: 11 },
  totalizadores: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 12 },
  totalizador: { flex: 1, minWidth: 100, gap: 3, padding: 10, borderRadius: 10, backgroundColor: paletas.claro.superficieElevada },
  valorTotal: { fontSize: 16, fontWeight: '800' },
  vazio: { marginVertical: 16, color: paletas.claro.textoSecundario, fontSize: 14, lineHeight: 21 },
  metaValores: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 7, marginTop: 4, marginBottom: 13 },
  valorMeta: { color: paletas.claro.textoPrincipal, fontSize: 22, fontWeight: '800' },
  metaObjetivo: { color: paletas.claro.textoSecundario, fontSize: 13 },
  trilho: { height: 10, borderRadius: 6, backgroundColor: paletas.claro.superficieElevada, overflow: 'hidden' },
  preenchimento: { height: '100%', borderRadius: 6 },
  metaRodape: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  link: { color: paletas.claro.textoLink, fontSize: 13, fontWeight: '700' },
  criarMeta: { minHeight: 90, flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconeAcao: { width: 42, height: 42, borderRadius: 14, backgroundColor: paletas.claro.primariaSuave, alignItems: 'center', justifyContent: 'center' },
  textoAcao: { flex: 1, color: paletas.claro.textoPrincipal, fontSize: 14, lineHeight: 20, fontWeight: '600' },
  leituraLinha: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 5 },
  iconeLeitura: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  leituraTexto: { flex: 1, gap: 5 },
  rotuloLeitura: { color: paletas.claro.textoSecundario, fontSize: 12, fontWeight: '600' },
  valorLeituraLinha: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 9 },
  valorLeitura: { color: paletas.claro.textoPrincipal, fontSize: 20, fontWeight: '800' },
  selo: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  textoSelo: { fontSize: 10, fontWeight: '700' },
  divisor: { height: 1, backgroundColor: paletas.claro.divisor, marginVertical: 12 },
  resumoSelecionado: { padding: 16, borderRadius: 12, backgroundColor: paletas.claro.superficieElevada, marginTop: 16 },
  mesTitulo: { color: paletas.claro.textoPrincipal, fontSize: 18, lineHeight: 24, fontWeight: '700' },
  seloResultado: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999 },
  comparativoMes: { marginTop: 14, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: paletas.claro.borda },
  comparativoTitulo: { color: paletas.claro.textoPrincipal, fontSize: 12, fontWeight: '700', marginBottom: 9 },
  comparativoLinhas: { flexDirection: 'row', gap: 8 },
  comparativoItem: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 4, rowGap: 2 },
  comparativoValor: { width: '100%', fontSize: 13, lineHeight: 18, fontWeight: '800', paddingLeft: 19 },
  }),
};
