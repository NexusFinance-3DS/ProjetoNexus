import { useSessao } from '../../contextos/ContextoSessao';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { paletas } from '../../tema/paletas';
import Icon from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import BarraNavegacao from "../../componentes/BarraNavegacao";
import { TelaAnimada } from "../../componentes/TelaAnimada";
import { useEstilosTema } from "../../contextos/ContextoTema";
import { useEstilosApp } from "../../style/style";
import { useResumoFinanceiro } from "../../ganchos/useResumoFinanceiro";
import { exportarDashboard } from "../../servicos/relatorio";
import { apiAutenticada, formatarReais } from "../../servicos/financeiro";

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


// Conteúdo financeiro local: os componentes e seus estilos pertencem a esta página.

const estilosCartaoPainel = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: '100%',
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
  },
});

/** Container visual usado nos cards do painel financeiro.
 * Centraliza borda, sombra, espaçamento e fundo, permitindo que os filhos definam o conteúdo.
 */
function CartaoPainel({ children, style, ...props }) {
  const { cores } = useEstilosApp();

  // props permite repassar accessibilityLabel, testID e outras propriedades nativas ao View.
  // style é aplicado por último para permitir ajustes locais.
  return <View {...props} style={[estilosCartaoPainel.card, { borderColor: cores.borda, backgroundColor: cores.superficie }, style]}>{children}</View>;
}


function ResumoPeriodoHistorico({ historico, cores }) {
  const [periodo, setPeriodo] = useState(12);
  const historicoPeriodo = historico.slice(-periodo);
  const totais = historicoPeriodo.reduce((acumulado, item) => ({
    receitas: acumulado.receitas + (Number(item.receitas) || 0),
    despesas: acumulado.despesas + (Number(item.despesas) || 0),
  }), { receitas: 0, despesas: 0 });
  const resultado = totais.receitas - totais.despesas;
  const mesesPositivos = historicoPeriodo.filter(item => (Number(item.saldo) || 0) > 0).length;
  const melhorMes = historicoPeriodo.reduce((melhor, item) => !melhor || Number(item.saldo) > Number(melhor.saldo) ? item : melhor, null);
  const taxaEconomia = totais.receitas > 0 ? resultado / totais.receitas * 100 : null;
  const corResultado = resultado < 0 ? cores.perigo : resultado > 0 ? cores.sucesso : cores.textoSecundario;
  const descricaoResultado = totais.receitas === 0 && totais.despesas === 0
    ? 'Ainda não houve movimentações no período.'
    : resultado < 0
      ? 'As despesas superaram as receitas no período.'
      : resultado > 0
        ? 'As receitas superaram as despesas no período.'
        : 'Receitas e despesas ficaram equilibradas no período.';
  const periodoMelhorMes = melhorMes ? `${melhorMes.periodo.slice(5, 7)}/${melhorMes.periodo.slice(2, 4)}` : 'Sem dados';

  return <View style={estilosResumoPeriodo.area}>
    <View style={estilosResumoPeriodo.cabecalhoPeriodo}>
      <Text style={[estilosResumoPeriodo.rotuloPeriodo, { color: cores.textoSecundario }]}>Comparativo mensal · últimos {periodo} meses</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel="Período do balanço" style={[estilosResumoPeriodo.filtrosPeriodo, { backgroundColor: cores.superficieElevada }]}>
        {[3, 6, 12].map(opcao => {
          const ativo = periodo === opcao;
          return <Pressable key={opcao} accessibilityRole="radio" accessibilityState={{ checked: ativo }} onPress={() => setPeriodo(opcao)} style={[estilosResumoPeriodo.filtroPeriodo, ativo && { backgroundColor: cores.primaria }]}>
            <Text style={[estilosResumoPeriodo.textoFiltro, { color: ativo ? cores.sobrePrimaria : cores.textoSecundario }]}>{opcao} meses</Text>
          </Pressable>;
        })}
      </View>
    </View>

    <View style={[estilosResumoPeriodo.destaque, { backgroundColor: corResultado + '18' }]}>
      <View style={estilosResumoPeriodo.rotuloDestaque}>
        <Icon name={resultado < 0 ? 'trending-down' : resultado > 0 ? 'trending-up' : 'remove'} size={18} color={corResultado} />
        <Text style={[estilosResumoPeriodo.rotulo, { color: cores.textoSecundario }]}>Resultado acumulado</Text>
      </View>
      <Text style={[estilosResumoPeriodo.resultado, { color: corResultado }]}>{formatarReais(resultado)}</Text>
      <Text style={[estilosResumoPeriodo.descricao, { color: cores.textoSecundario }]}>
        {descricaoResultado}
      </Text>
    </View>

    <View style={estilosResumoPeriodo.linhaIndicadores}>
      <View style={[estilosResumoPeriodo.indicador, { backgroundColor: cores.superficieElevada }]}>
        <Text style={[estilosResumoPeriodo.rotulo, { color: cores.textoSecundario }]}>Meses no positivo</Text>
        <Text style={[estilosResumoPeriodo.valorIndicador, { color: cores.textoPrincipal }]}>{mesesPositivos} de {historicoPeriodo.length}</Text>
      </View>
      <View style={[estilosResumoPeriodo.indicador, { backgroundColor: cores.superficieElevada }]}>
        <Text style={[estilosResumoPeriodo.rotulo, { color: cores.textoSecundario }]}>Taxa de economia</Text>
        <Text style={[estilosResumoPeriodo.valorIndicador, { color: taxaEconomia !== null && taxaEconomia < 0 ? cores.perigo : cores.textoPrincipal }]}>
          {taxaEconomia === null ? '—' : `${taxaEconomia.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`}
        </Text>
      </View>
    </View>

    <View style={[estilosResumoPeriodo.melhorMes, { borderTopColor: cores.divisor }]}>
      <Text style={[estilosResumoPeriodo.rotulo, { color: cores.textoSecundario }]}>Melhor mês</Text>
      <Text style={[estilosResumoPeriodo.valorMelhorMes, { color: cores.textoPrincipal }]}>
        {periodoMelhorMes} · {melhorMes ? formatarReais(melhorMes.saldo) : '—'}
      </Text>
    </View>
  </View>;
}

const estilosResumoPeriodo = StyleSheet.create({
  area: { gap: 10, marginTop: 2 },
  cabecalhoPeriodo: { alignItems: 'flex-start', gap: 10, marginBottom: 2 },
  rotuloPeriodo: { color: paletas.claro.textoSecundario, fontSize: 12, lineHeight: 18 },
  filtrosPeriodo: { flexDirection: 'row', alignSelf: 'flex-start', gap: 6, padding: 5, borderRadius: 14 },
  filtroPeriodo: { minHeight: 34, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 11 },
  textoFiltro: {color: paletas.escuro.textoSecundario, fontSize: 12, fontWeight: '600' },
  destaque: { padding: 14, borderRadius: 14, gap: 3 },
  rotuloDestaque: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  rotulo: { fontSize: 11, lineHeight: 16, fontWeight: '600' },
  resultado: { fontSize: 25, lineHeight: 32, fontWeight: '800' },
  descricao: { fontSize: 12, lineHeight: 17 },
  linhaIndicadores: { flexDirection: 'row', gap: 9 },
  indicador: { flex: 1, minWidth: 0, padding: 12, borderRadius: 12, gap: 4 },
  valorIndicador: { fontSize: 17, lineHeight: 22, fontWeight: '800' },
  melhorMes: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, borderTopWidth: 1, paddingTop: 11 },
  valorMelhorMes: { fontSize: 13, fontWeight: '700' },
});


// Níveis de alerta do limite:
// - Verde: até 69,9%, gasto ainda dentro de uma faixa confortável;
// - Laranja: de 70% a 99,9%, limite merece atenção;
// - Vermelho: a partir de 100%, limite atingido ou ultrapassado.
function obterCorPorPercentual(percentual, cores) {
  if (!Number.isFinite(percentual) || percentual <= 0) return cores.sucesso;
  if (percentual >= 100) return cores.perigo;
  if (percentual >= 70) return cores.graficoLaranja;
  return cores.sucesso;
}

function obterSituacaoPorPercentual(percentual) {
  if (!Number.isFinite(percentual) || percentual <= 0) return 'Dentro do planejado';
  if (percentual >= 100) return 'Limite atingido ou ultrapassado';
  if (percentual >= 70) return 'Atenção: limite perto do máximo';
  return 'Dentro do planejado';
}

function Cartao({ titulo, subtitulo, children, style, aoExportar, exportando }) {
  const estilos = useEstilosTema(estilosVisaoPorTema);
  const { cores } = useEstilosApp();
  return <CartaoPainel style={style}>
    <View style={estilos.cabecalho}>
      <View style={estilos.titulos}>
        <Text accessibilityRole="header" style={estilos.titulo}>{titulo}</Text>
        {!!subtitulo && <Text style={estilos.legenda}>{subtitulo}</Text>}
      </View>
      {aoExportar && <Pressable accessibilityRole="button" accessibilityLabel={`Baixar PDF de ${titulo}`} disabled={exportando} onPress={aoExportar} style={estilos.botaoBaixar}>
        <Icon name={exportando ? 'hourglass-empty' : 'file-download'} size={19} color={cores.primaria} />
      </Pressable>}
    </View>
    {children}
  </CartaoPainel>;
}


function VisaoFinanceira({ dados, aoExportar, exportando = false, aoAdicionarLimite }) {
  const estilos = useEstilosTema(estilosVisaoPorTema);
  const { cores } = useEstilosApp();
  const { autenticado } = useSessao();
  const { width: largura, fontScale } = useWindowDimensions();
  const [modalLimiteVisivel, setModalLimiteVisivel] = useState(false);
  const [valorTotalLimite, setValorTotalLimite] = useState('');
  const [limiteTotal, setLimiteTotal] = useState(0);
  const [mostrarTodasCategorias, setMostrarTodasCategorias] = useState(false);

  useEffect(() => {
    if (!autenticado) {
      setLimiteTotal(0);
      return;
    }

    let ativo = true;
    async function carregarLimite() {
      try {
        const configuracoes = await apiAutenticada('/configuracoes');
        if (!ativo) return;
        setLimiteTotal(Number(configuracoes?.limiteGastoTotal || 0));
      } catch {
        if (ativo) setLimiteTotal(0);
      }
    }

    carregarLimite();
    return () => {
      ativo = false;
    };
  }, [autenticado]);

  const larguraGrande = largura >= 900 && fontScale <= 1.3;
  const historico = (dados.historico || []).slice(-12);
  const previsao = dados.previsao || { totalReceitas: 0, totalDespesas: 0, saldo: 0 };
  const categorias = dados.categorias || [];
  const referencia = dados.dataReferencia ? `${dados.dataReferencia.slice(8, 10)}/${dados.dataReferencia.slice(5, 7)}/${dados.dataReferencia.slice(0, 4)}` : 'Mês atual';

  const abrirModalLimite = () => {
    if (typeof aoAdicionarLimite === 'function') {
      aoAdicionarLimite();
      return;
    }
    setModalLimiteVisivel(true);
  };

  const fecharModalLimite = () => {
    setModalLimiteVisivel(false);
    setValorTotalLimite('');
  };

  const salvarLimite = async () => {
    const valorNumerico = Number(String(valorTotalLimite).replace(/[R$\s.]/g, '').replace(',', '.'));

    if (Number.isNaN(valorNumerico) || valorNumerico <= 0) return;

    setLimiteTotal(valorNumerico);
    if (autenticado) {
      try {
        await apiAutenticada('/configuracoes', {
          method: 'PUT',
          body: JSON.stringify({ limiteGastoTotal: valorNumerico })
        });
      } catch {
      }
    }
    fecharModalLimite();
  };

  // MESES converte número do período em abreviação; rotuloMes monta jan/26, por exemplo.
  // obterCorPorPercentual usa verde, amarelo ou vermelho conforme proximidade do limite.
  // obterSituacaoPorPercentual fornece a mensagem correspondente ao percentual.
  // Só mostramos categorias que tiveram gasto no mês atual.
  // Categorias com valor zero não recebem limite próprio nem confundem o usuário.
  const listaLimites = categorias.length
    ? categorias
        .map(item => ({ nome: item.nome, valor: Number(item.valor) || 0 }))
        .filter(item => item.valor > 0)
    : [];
  const listaLimitesOrdenada = [...listaLimites].sort((a, b) => b.valor - a.valor);
  const categoriasVisiveis = mostrarTodasCategorias ? listaLimitesOrdenada : listaLimitesOrdenada.slice(0, 5);
  const temCategorias = listaLimitesOrdenada.length > 0;
  const totalGasto = listaLimitesOrdenada.reduce((acumulador, item) => acumulador + item.valor, 0);
  // limiteDefinido informa se o usuário configurou um teto maior que zero.
  const limiteDefinido = limiteTotal > 0;
  // Sem limite definido, não faz sentido calcular disponível por subtração: disponível fica neutro em R$ 0,00.
  const valorDisponivel = limiteDefinido ? limiteTotal - totalGasto : 0;
  // A barra geral só recebe um percentual real quando existe limite configurado.
  const percentualUtilizado = limiteDefinido ? (totalGasto / limiteTotal) * 100 : 0;
  const corGastoTotal = limiteDefinido ? obterCorPorPercentual(percentualUtilizado, cores) : cores.textoSecundario;
  // Sem limite, orienta o usuário a definir o teto; com limite, usa a situação pelos percentuais.
  const situacaoGastoTotal = limiteDefinido ? obterSituacaoPorPercentual(percentualUtilizado) : 'Defina um limite para acompanhar';
  const existemMaisCategorias = listaLimitesOrdenada.length > 5;

  return <View style={estilos.visaoGeral}>
    <View style={[estilos.grade, larguraGrande && estilos.duasColunas]}>
      <Cartao titulo="Balanço do período" subtitulo="Resultado acumulado, taxa de economia e meses positivos" aoExportar={aoExportar ? () => aoExportar('resultados') : undefined} exportando={exportando} style={larguraGrande && estilos.coluna}>
        {historico.length ? <ResumoPeriodoHistorico historico={historico} cores={cores} /> : <Text style={estilos.vazio}>Ainda não há histórico suficiente para resumir o período.</Text>}
        {!!historico.length && <Text style={estilos.nota}>O mês atual considera os valores até a data de referência.</Text>}
      </Cartao>

      <Cartao titulo="Estimativa do mês" subtitulo={`Previsão até o fim do mês · ${referencia}`} aoExportar={aoExportar ? () => aoExportar('indicadores') : undefined} exportando={exportando} style={larguraGrande && estilos.coluna}>
        {/* Receita estimada = realizada + prevista; despesa estimada = realizada + prevista. */}
        {[
          ['Receitas do mês', previsao.totalReceitas, previsao.receitasRealizadas, previsao.receitasPrevistas, cores.sucesso],
          ['Despesas do mês', previsao.totalDespesas, previsao.despesasRealizadas, previsao.despesasPrevistas, cores.perigo],
        ].map(item => {
          const nome = item[0];
          const total = item[1];
          const realizado = item[2];
          const previsto = item[3];
          const cor = item[4];
          const realizadoSeguro = Number(realizado) || 0;
          const previstoSeguro = Number(previsto) || 0;
          const totalSeguro = Number(total) || realizadoSeguro + previstoSeguro;
          const percentualRealizado = totalSeguro > 0 ? Math.min(100, (realizadoSeguro / totalSeguro) * 100) : 0;

          return <View key={nome} style={estilos.linhaResumo}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
              <Text style={estilos.rotulo}>{nome}</Text>
              <Text style={[estilos.valorResumo, { color: cor }]}>{formatarReais(totalSeguro)}</Text>
            </View>
            <View style={{ height: 7, borderRadius: 5, backgroundColor: cores.superficieElevada, overflow: 'hidden', marginTop: 8 }}>
              <View style={{ height: '100%', width: `${percentualRealizado}%`, borderRadius: 5, backgroundColor: cor }} />
            </View>
            <Text style={estilos.pequeno}>
              Já realizado: {formatarReais(realizadoSeguro)} · Ainda previsto: {formatarReais(previstoSeguro)}
            </Text>
          </View>;
        })}

        <View style={{ paddingVertical: 14, marginTop: 4, borderTopWidth: 1, borderTopColor: cores.divisor }}>
          <Text style={estilos.rotulo}>Resultado estimado do mês</Text>
          <Text style={{ color: Number(previsao.saldo) < 0 ? cores.perigo : cores.sucesso, fontSize: 20, fontWeight: '800', marginTop: 4 }}>
            {formatarReais(previsao.saldo)}
          </Text>
          <Text style={estilos.pequeno}>
            Receitas estimadas menos despesas estimadas deste mês. Não inclui o saldo que já existia antes do mês.
          </Text>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
            <View style={{ flexGrow: 1, flexBasis: 145, padding: 12, borderRadius: 12, backgroundColor: "#282727", borderWidth: 1, borderColor: cores.borda }}>
              <Text style={estilos.rotuloResumo}>Saldo disponível agora</Text>
              <Text style={{ color: Number(dados.saldoDisponivel) < 0 ? cores.perigo : cores.sucesso, fontSize: 16, fontWeight: '800', marginTop: 4 }}>
                {formatarReais(dados.saldoDisponivel)}
              </Text>
              <Text style={estilos.pequeno}>Já considera o que ocorreu até hoje.</Text>
            </View>

            <View style={{flexGrow: 1, flexBasis: 145, padding: 12, borderRadius: 12, backgroundColor: "#282727", borderWidth: 1, borderColor: cores.borda }}>
              <Text style={estilos.rotuloResumo}>Saldo no fim do mês</Text>
              <Text style={{ color: Number(dados.saldoPrevisto) < 0 ? cores.perigo : cores.textoLink, fontSize: 16, fontWeight: '800', marginTop: 4 }}>
                {formatarReais(dados.saldoPrevisto)}
              </Text>
              <Text style={estilos.pequeno}>Saldo atual mais receitas previstas menos despesas previstas.</Text>
            </View>
          </View>

          <Text style={[estilos.pequeno, { marginTop: 10 }]}>Já realizado no mês: {formatarReais(previsao.saldoRealizado)} · Efeito dos lançamentos previstos: {formatarReais(previsao.saldoPrevistoRestante)}</Text>
        </View>

        <Text style={estilos.nota}>Inclui somente lançamentos confirmados, pendentes ou agendados até o fim deste mês; não adiciona valores que ainda não foram cadastrados.</Text>
      </Cartao>
    </View>

    <View style={[estilos.grade, larguraGrande && estilos.duasColunas]}>
      <Cartao
        titulo="Planejamento mensal"
        subtitulo="O limite abaixo vale para todas as despesas do mês."
      >
        {/* Cabeçalho do limite: valor único, botão de edição e estado geral. */}
        {limiteDefinido ? (
          <View style={{ borderRadius: 16, borderWidth: 1, borderColor: cores.borda, backgroundColor: "#282727", padding: 14, marginBottom: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={estilos.rotuloResumo}>Limite mensal único</Text>
                <Text style={{ color: cores.textoPrincipal, fontSize: 24, lineHeight: 30, fontWeight: '800', marginTop: 3 }}>
                  {formatarReais(limiteTotal)}
                </Text>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Editar limite mensal" onPress={abrirModalLimite} style={estilos.botaoAdicionarContainer}>
                <Text style={estilos.textoBotaoLimite}>Editar limite</Text>
              </Pressable>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, marginTop: 14 }}>
              <View style={{ flex: 1 }}>
                <Text style={estilos.rotuloResumo}>Gasto no mês</Text>
                <Text style={{ color: corGastoTotal, fontSize: 17, fontWeight: '800', marginTop: 3 }}>{formatarReais(totalGasto)}</Text>
              </View>
              <View style={{ flex: 1, alignItems: 'flex-end' }}>
                <Text style={estilos.rotuloResumo}>{valorDisponivel >= 0 ? 'Ainda disponível' : 'Acima do limite'}</Text>
                <Text style={{ color: valorDisponivel >= 0 ? corGastoTotal : cores.perigo, fontSize: 17, fontWeight: '800', marginTop: 3 }}>
                  {formatarReais(Math.abs(valorDisponivel))}
                </Text>
              </View>
            </View>

            <View style={{ height: 10, borderRadius: 6, backgroundColor: cores.superficieElevada, overflow: 'hidden', marginTop: 14 }}>
              <View style={{ height: '100%', width: `${Math.min(100, percentualUtilizado)}%`, borderRadius: 6, backgroundColor: corGastoTotal }} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginTop: 7 }}>
              <Text style={[estilos.pequeno, { color: corGastoTotal, flex: 1 }]}>
                {percentualUtilizado.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% utilizado
              </Text>
              <Text style={[estilos.pequeno, { color: corGastoTotal, flex: 1, textAlign: 'right' }]}>
                {situacaoGastoTotal}
              </Text>
            </View>
            {percentualUtilizado >= 70 && (
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 10, borderRadius: 10, marginTop: 12, backgroundColor: percentualUtilizado >= 100 ? cores.perigoSuave : cores.superficieElevada }}>
                <Icon name="warning-amber" size={18} color={percentualUtilizado >= 100 ? cores.perigo : cores.graficoLaranja} />
                <Text accessibilityLiveRegion="polite" style={{ flex: 1, color: percentualUtilizado >= 100 ? cores.perigo : cores.graficoLaranja, fontSize: 13, lineHeight: 18, fontWeight: '600' }}>
                  {percentualUtilizado >= 100
                    ? 'Você atingiu ou ultrapassou seu limite mensal de gastos.'
                    : `Atenção: você já utilizou ${percentualUtilizado.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% do limite mensal.`}
                </Text>
              </View>
            )}
          </View>
        ) : (
          <View style={estilos.areaVazia}>
            <Text style={estilos.vazio}>Defina um único limite para todas as despesas deste mês.</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Adicionar limite de gastos" onPress={abrirModalLimite} style={estilos.botaoAdicionarCentralizado}>
              <Text style={estilos.textoBotaoAdicionarVazio}>Adicionar limite</Text>
            </Pressable>
          </View>
        )}

        {/* Distribuição das despesas: separada do status do limite. */}
        {temCategorias ? (
          <>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2, marginBottom: 2 }}>
              <Text style={{ color: cores.textoPrincipal, fontSize: 14, fontWeight: '700' }}>Distribuição por categoria</Text>
              <Text style={estilos.pequeno}>Do total gasto</Text>
            </View>

            {categoriasVisiveis.map((item, index) => {
              const valor = Number(item.valor) || 0;
              const participacao = totalGasto > 0 ? (valor / totalGasto) * 100 : 0;
              return <View key={`${item.nome}-${index}`} style={estilos.categoria}>
                <View style={estilos.categoriaCabecalho}>
                  <Text style={estilos.rotulo}>{item.nome}</Text>
                  <Text style={estilos.valorResumo}>{formatarReais(valor)}</Text>
                </View>
                <View style={estilos.trilho}>
                  <View style={[estilos.preenchimento, { width: `${Math.min(100, participacao)}%`, backgroundColor: cores.primaria }]} />
                </View>
                <Text style={estilos.pequeno}>{participacao.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% das despesas do mês</Text>
              </View>;
            })}

            {existemMaisCategorias && (
              <Pressable accessibilityRole="button" accessibilityLabel={mostrarTodasCategorias ? 'Ocultar outras categorias' : 'Mostrar outras categorias'} onPress={() => setMostrarTodasCategorias(valor => !valor)} style={estilos.botaoOutrasCategorias}>
                <Text style={estilos.textoBotaoOutrasCategorias}>{mostrarTodasCategorias ? 'Ver menos' : 'Ver outras categorias'}</Text>
                <Icon name={mostrarTodasCategorias ? 'arrow-upward' : 'arrow-forward'} size={15} color={cores.textoPrincipal} />
              </Pressable>
            )}
          </>
        ) : limiteDefinido ? (
          <Text style={estilos.vazio}>Nenhuma despesa realizada neste mês ainda.</Text>
        ) : null}
      </Cartao>
    </View>

    <Modal visible={modalLimiteVisivel} transparent animationType="fade" statusBarTranslucent onRequestClose={fecharModalLimite}>
      <Pressable style={estilos.fundoModal} onPress={fecharModalLimite}>
        <Pressable style={estilos.modalCartao} onPress={evento => evento.stopPropagation()}>
          <Text style={estilos.modalTitulo}>{limiteDefinido ? 'Editar limite mensal' : 'Definir limite mensal'}</Text>
          <Text style={estilos.modalDescricao}>
            Informe o teto máximo para todas as despesas do mês. Esse valor não será repetido para cada categoria: ele será dividido pelo consumo real de todas elas.
          </Text>

          <Text style={estilos.labelCampo}>Valor total do limite</Text>
          <TextInput
            style={estilos.campo}
            placeholder="R$ 0,00"
            placeholderTextColor={cores.textoIndicativo}
            value={valorTotalLimite}
            onChangeText={setValorTotalLimite}
            keyboardType="decimal-pad"
          />

          <View style={estilos.modalAcoes}>
            <Pressable style={[estilos.botaoModal, estilos.botaoSecundario]} onPress={fecharModalLimite}>
              <Text style={[estilos.textoBotaoModal, { color: cores.textoPrincipal }]}>Cancelar</Text>
            </Pressable>
            <Pressable
              style={[
                estilos.botaoModal,
                { backgroundColor: cores.primaria },
                (!valorTotalLimite || Number(String(valorTotalLimite).replace(/[R$\s.]/g, '').replace(',', '.')) <= 0) && estilos.botaoDesabilitado,
              ]}
              onPress={salvarLimite}
              disabled={!valorTotalLimite || Number(String(valorTotalLimite).replace(/[R$\s.]/g, '').replace(',', '.')) <= 0}
            >
              <Text style={[estilos.textoBotaoModal, { color: cores.sobrePrimaria }]}>Salvar</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  </View>;
}

const estilosVisaoPorTema = {
  escuro: StyleSheet.create({
  cabecalhoLimite: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },

  botaoAdicionarLimite: {
    minHeight: 42,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },

  textoAdicionarLimite: {
    color: paletas.escuro.textoLink,
    fontSize: 13,
    fontWeight: '700',
  },
  resumoLimite: { gap: 10, marginBottom: 4 },
  valorLimite: { color: paletas.escuro.textoPrincipal, fontSize: 26, fontWeight: '700' },
  separadorLimites: { height: 1, backgroundColor: paletas.escuro.divisor, marginVertical: 8 },
  visaoGeral: { gap: 16, marginTop: 16, maxWidth: '100%' },
  grade: { gap: 16, width: '100%' },
  duasColunas: { flexDirection: 'row', alignItems: 'stretch', flexWrap: 'wrap' },
  coluna: { flex: 1, minWidth: 0 },
  cabecalho: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 16, flexWrap: 'wrap' },
  titulos: { flex: 1, gap: 3, minWidth: 0 },
  titulo: { fontSize: 17, lineHeight: 23, fontWeight: '700', color: paletas.escuro.textoPrincipal, flexShrink: 1 },
  legenda: { fontSize: 12, lineHeight: 18, color: paletas.escuro.textoSecundario, flexShrink: 1 },
  botaoBaixar: { width: 38, height: 38, borderRadius: 13, borderWidth: 1, borderColor: paletas.escuro.borda, alignItems: 'center', justifyContent: 'center' },
  totalLimiteBox: { flex: 1, minWidth: 0, gap: 3 },
  valorTotalLimite: { color: paletas.escuro.textoPrincipal, fontSize: 18, fontWeight: '800', flexShrink: 1 },
  botaoAdicionarContainer: { alignSelf: 'flex-end', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, backgroundColor: paletas.escuro.primariaSuave, marginTop: 2, maxWidth: '100%' },
  areaVazia: { minHeight: 130, alignItems: 'center', justifyContent: 'center', marginVertical: 8 },
  botaoAdicionarCentralizado: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 999, backgroundColor: paletas.escuro.primariaSuave, alignItems: 'center', justifyContent: 'center', maxWidth: '100%' },
  textoBotaoLimite: { color: paletas.escuro.primaria, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  textoBotaoAdicionarVazio: { color: paletas.escuro.primaria, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  nota: { color: paletas.escuro.textoSecundario, fontSize: 12, lineHeight: 18, marginTop: 10, flexShrink: 1 },
  linhaResumo: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: paletas.escuro.divisor, gap: 8, flexShrink: 1 },
  rotulo: { color: paletas.escuro.textoPrincipal, fontSize: 14, fontWeight: '600', flexShrink: 1 },
  valorResumo: { color: paletas.escuro.textoPrincipal, fontSize: 15, fontWeight: '700', flexShrink: 1 },
  pequeno: { color: paletas.escuro.textoSecundario, fontSize: 11, lineHeight: 17, flexShrink: 1 },
  categoria: { gap: 7, marginTop: 14, minWidth: 0 },
  categoriaCabecalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, minWidth: 0 },
  trilho: { height: 8, borderRadius: 5, backgroundColor: paletas.escuro.superficieElevada, overflow: 'hidden', minWidth: 0 },
  preenchimento: { height: '100%', borderRadius: 5 },
  rodapeLimite: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 18, gap: 12, flexWrap: 'wrap' },
  resumoLimiteRight: { flex: 1, alignItems: 'flex-end', minWidth: 0 },
  rotuloResumo: { color: paletas.escuro.textoSecundario, fontSize: 12, lineHeight: 18, flexShrink: 1 },
  valorResumoTotal: { color: paletas.escuro.textoPrincipal, fontSize: 16, fontWeight: '700', marginTop: 4, flexShrink: 1 },
  valorResumoDisponivel: { fontSize: 16, fontWeight: '700', marginTop: 4, flexShrink: 1 },
  usoLimiteWrap: { marginTop: 12, minWidth: 0 },
  trilhoResumo: { height: 8, borderRadius: 5, backgroundColor: paletas.escuro.superficieElevada, overflow: 'hidden', minWidth: 0 },
  preenchimentoResumo: { height: '100%', borderRadius: 5, backgroundColor: paletas.escuro.primaria },
  botaoOutrasCategorias: { minHeight: 40, flexDirection: 'row', alignSelf: 'center', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, borderRadius: 12, backgroundColor: paletas.escuro.primariaSuave, gap: 5, paddingVertical: 10, marginTop: 5 },
  textoBotaoOutrasCategorias: { color: paletas.escuro.textoPrincipal, fontWeight: '700', fontSize: 12, textAlign: 'center' },
  vazio: { marginVertical: 16, color: paletas.escuro.textoSecundario, fontSize: 14, lineHeight: 21, flexShrink: 1 },
  fundoModal: { flex: 1, backgroundColor: paletas.escuro.sobreposicao, justifyContent: 'center', paddingHorizontal: 20 },
  modalCartao: { backgroundColor: paletas.escuro.superficie, borderRadius: 18, borderWidth: 1, borderColor: paletas.escuro.borda, padding: 20, maxWidth: 520, width: '100%', alignSelf: 'center' },
  modalTitulo: { color: paletas.escuro.textoPrincipal, fontSize: 20, fontWeight: '700', marginBottom: 6, flexShrink: 1 },
  modalDescricao: { color: paletas.escuro.textoSecundario, fontSize: 13, lineHeight: 19, marginBottom: 16, flexShrink: 1 },
  labelCampo: { color: paletas.escuro.textoPrincipal, fontSize: 13, fontWeight: '600', marginBottom: 8, flexShrink: 1 },
  campo: { minHeight: 46, backgroundColor: paletas.escuro.fundo, borderWidth: 1, borderColor: paletas.escuro.borda, borderRadius: 10, paddingHorizontal: 12, color: paletas.escuro.textoPrincipal, marginBottom: 14 },
  modalAcoes: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 8, flexWrap: 'wrap' },
  botaoModal: { minHeight: 50, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 14, justifyContent: 'center', alignItems: 'center', flex: 1, minWidth: 110 },
  botaoSecundario: { backgroundColor: paletas.escuro.superficie, borderWidth: 1, borderColor: paletas.escuro.borda },
  botaoDesabilitado: { opacity: 0.5 },
  textoBotaoModal: { fontWeight: '700', fontSize: 16, textAlign: 'center' },
  resultadoMes: { marginTop: 4, paddingVertical: 14, borderTopWidth: 1, borderTopColor: paletas.escuro.divisor },
  resultadoMesCabecalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' },
  resultadoMesTexto: { flex: 1, minWidth: 150, gap: 3 },
  resultadoMesValor: { fontSize: 20, lineHeight: 26, fontWeight: '800', textAlign: 'right', flexShrink: 1 },
  saldosProjecao: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  saldoProjecaoItem: { flexGrow: 1, flexBasis: 145, minWidth: 0, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: paletas.escuro.borda, backgroundColor: paletas.escuro.superficieElevada, gap: 4 },
  saldoProjecaoValor: { fontSize: 16, lineHeight: 22, fontWeight: '800', flexShrink: 1 },
  resultadoMesDetalhe: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginTop: 10, flexWrap: 'wrap' },
  }),
  claro: StyleSheet.create({
  cabecalhoLimite: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },

  botaoAdicionarLimite: {
    minHeight: 42,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },

  textoAdicionarLimite: {
    color: paletas.claro.textoLink,
    fontSize: 13,
    fontWeight: '700',
  },
  resumoLimite: { gap: 10, marginBottom: 4 },
  valorLimite: { color: paletas.claro.textoPrincipal, fontSize: 26, fontWeight: '700' },
  separadorLimites: { height: 1, backgroundColor: paletas.claro.divisor, marginVertical: 8 },
  visaoGeral: { gap: 16, marginTop: 16, maxWidth: '100%' },
  grade: { gap: 16, width: '100%' },
  duasColunas: { flexDirection: 'row', alignItems: 'stretch', flexWrap: 'wrap' },
  coluna: { flex: 1, minWidth: 0 },
  cabecalho: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 16, flexWrap: 'wrap' },
  titulos: { flex: 1, gap: 3, minWidth: 0 },
  titulo: { fontSize: 17, lineHeight: 23, fontWeight: '700', color: paletas.claro.textoPrincipal, flexShrink: 1 },
  legenda: { fontSize: 12, lineHeight: 18, color: paletas.claro.textoSecundario, flexShrink: 1 },
  botaoBaixar: { width: 38, height: 38, borderRadius: 13, borderWidth: 1, borderColor: paletas.claro.borda, alignItems: 'center', justifyContent: 'center' },
  totalLimiteBox: { flex: 1, minWidth: 0, gap: 3 },
  valorTotalLimite: { color: paletas.claro.textoPrincipal, fontSize: 18, fontWeight: '800', flexShrink: 1 },
  botaoAdicionarContainer: { alignSelf: 'flex-end', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, backgroundColor: paletas.claro.primariaSuave, marginTop: 2, maxWidth: '100%' },
  areaVazia: { minHeight: 130, alignItems: 'center', justifyContent: 'center', marginVertical: 8 },
  botaoAdicionarCentralizado: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 999, backgroundColor: paletas.claro.primariaSuave, alignItems: 'center', justifyContent: 'center', maxWidth: '100%' },
  textoBotaoLimite: { color: paletas.claro.primaria, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  textoBotaoAdicionarVazio: { color: paletas.claro.primaria, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  nota: { color: paletas.claro.textoSecundario, fontSize: 12, lineHeight: 18, marginTop: 10, flexShrink: 1 },
  linhaResumo: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: paletas.claro.divisor, gap: 8, flexShrink: 1 },
  rotulo: { color: paletas.claro.textoPrincipal, fontSize: 14, fontWeight: '600', flexShrink: 1 },
  valorResumo: { color: paletas.claro.textoPrincipal, fontSize: 15, fontWeight: '700', flexShrink: 1 },
  pequeno: { color: paletas.claro.textoSecundario, fontSize: 11, lineHeight: 17, flexShrink: 1 },
  categoria: { gap: 7, marginTop: 14, minWidth: 0 },
  categoriaCabecalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, minWidth: 0 },
  trilho: { height: 8, borderRadius: 5, backgroundColor: paletas.claro.superficieElevada, overflow: 'hidden', minWidth: 0 },
  preenchimento: { height: '100%', borderRadius: 5 },
  rodapeLimite: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 18, gap: 12, flexWrap: 'wrap' },
  resumoLimiteRight: { flex: 1, alignItems: 'flex-end', minWidth: 0 },
  rotuloResumo: { color: paletas.claro.textoSecundario, fontSize: 12, lineHeight: 18, flexShrink: 1 },
  valorResumoTotal: { color: paletas.claro.textoPrincipal, fontSize: 16, fontWeight: '700', marginTop: 4, flexShrink: 1 },
  valorResumoDisponivel: { fontSize: 16, fontWeight: '700', marginTop: 4, flexShrink: 1 },
  usoLimiteWrap: { marginTop: 12, minWidth: 0 },
  trilhoResumo: { height: 8, borderRadius: 5, backgroundColor: paletas.claro.superficieElevada, overflow: 'hidden', minWidth: 0 },
  preenchimentoResumo: { height: '100%', borderRadius: 5, backgroundColor: paletas.claro.primaria },
  botaoOutrasCategorias: { minHeight: 40, flexDirection: 'row', alignSelf: 'center', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, borderRadius: 12, backgroundColor: paletas.claro.primariaSuave, gap: 5, paddingVertical: 10, marginTop: 5 },
  textoBotaoOutrasCategorias: { color: paletas.claro.textoPrincipal, fontWeight: '700', fontSize: 12, textAlign: 'center' },
  vazio: { marginVertical: 16, color: paletas.claro.textoSecundario, fontSize: 14, lineHeight: 21, flexShrink: 1 },
  fundoModal: { flex: 1, backgroundColor: paletas.claro.sobreposicao, justifyContent: 'center', paddingHorizontal: 20 },
  modalCartao: { backgroundColor: paletas.claro.superficie, borderRadius: 18, borderWidth: 1, borderColor: paletas.claro.borda, padding: 20, maxWidth: 520, width: '100%', alignSelf: 'center' },
  modalTitulo: { color: paletas.claro.textoPrincipal, fontSize: 20, fontWeight: '700', marginBottom: 6, flexShrink: 1 },
  modalDescricao: { color: paletas.claro.textoSecundario, fontSize: 13, lineHeight: 19, marginBottom: 16, flexShrink: 1 },
  labelCampo: { color: paletas.claro.textoPrincipal, fontSize: 13, fontWeight: '600', marginBottom: 8, flexShrink: 1 },
  campo: { minHeight: 46, backgroundColor: paletas.claro.fundo, borderWidth: 1, borderColor: paletas.claro.borda, borderRadius: 10, paddingHorizontal: 12, color: paletas.claro.textoPrincipal, marginBottom: 14 },
  modalAcoes: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 8, flexWrap: 'wrap' },
  botaoModal: { minHeight: 50, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 14, justifyContent: 'center', alignItems: 'center', flex: 1, minWidth: 110 },
  botaoSecundario: { backgroundColor: paletas.claro.superficie, borderWidth: 1, borderColor: paletas.claro.borda },
  botaoDesabilitado: { opacity: 0.5 },
  textoBotaoModal: { fontWeight: '700', fontSize: 16, textAlign: 'center' },
  resultadoMes: { marginTop: 4, paddingVertical: 14, borderTopWidth: 1, borderTopColor: paletas.claro.divisor },
  resultadoMesCabecalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' },
  resultadoMesTexto: { flex: 1, minWidth: 150, gap: 3 },
  resultadoMesValor: { fontSize: 20, lineHeight: 26, fontWeight: '800', textAlign: 'right', flexShrink: 1 },
  saldosProjecao: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  saldoProjecaoItem: { flexGrow: 1, flexBasis: 145, minWidth: 0, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: paletas.claro.borda, backgroundColor: paletas.claro.superficieElevada, gap: 4 },
  saldoProjecaoValor: { fontSize: 16, lineHeight: 22, fontWeight: '800', flexShrink: 1 },
  resultadoMesDetalhe: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginTop: 10, flexWrap: 'wrap' },
  }),
};
// Componente responsável por exibir o panorama financeiro completo.
// Reúne evolução histórica, projeção do mês, limite de gastos por categoria e resumo de disponibilidade.
// Também permite adicionar ou editar o limite total e exportar alguns cartões em PDF.
