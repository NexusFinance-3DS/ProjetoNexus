import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from '@expo/vector-icons/MaterialIcons';
import { paletas } from '../tema/paletas';
import { formatarReais } from '../servicos/financeiro';

export default function ResumoPeriodoHistorico({ historico, cores }) {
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

  return <View style={estilos.area}>
    <View style={estilos.cabecalhoPeriodo}>
      <Text style={[estilos.rotuloPeriodo, { color: cores.textoSecundario }]}>Comparativo mensal · últimos {periodo} meses</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel="Período do balanço" style={[estilos.filtrosPeriodo, { backgroundColor: cores.superficieElevada }]}>
        {[3, 6, 12].map(opcao => {
          const ativo = periodo === opcao;
          return <Pressable key={opcao} accessibilityRole="radio" accessibilityState={{ checked: ativo }} onPress={() => setPeriodo(opcao)} style={[estilos.filtroPeriodo, ativo && { backgroundColor: cores.primaria }]}>
            <Text style={[estilos.textoFiltro, { color: ativo ? cores.sobrePrimaria : cores.textoSecundario }]}>{opcao} meses</Text>
          </Pressable>;
        })}
      </View>
    </View>

    <View style={[estilos.destaque, { backgroundColor: corResultado + '18' }]}>
      <View style={estilos.rotuloDestaque}>
        <Icon name={resultado < 0 ? 'trending-down' : resultado > 0 ? 'trending-up' : 'remove'} size={18} color={corResultado} />
        <Text style={[estilos.rotulo, { color: cores.textoSecundario }]}>Resultado acumulado</Text>
      </View>
      <Text style={[estilos.resultado, { color: corResultado }]}>{formatarReais(resultado)}</Text>
      <Text style={[estilos.descricao, { color: cores.textoSecundario }]}>
        {descricaoResultado}
      </Text>
    </View>

    <View style={estilos.linhaIndicadores}>
      <View style={[estilos.indicador, { backgroundColor: cores.superficieElevada }]}>
        <Text style={[estilos.rotulo, { color: cores.textoSecundario }]}>Meses no positivo</Text>
        <Text style={[estilos.valorIndicador, { color: cores.textoPrincipal }]}>{mesesPositivos} de {historicoPeriodo.length}</Text>
      </View>
      <View style={[estilos.indicador, { backgroundColor: cores.superficieElevada }]}>
        <Text style={[estilos.rotulo, { color: cores.textoSecundario }]}>Taxa de economia</Text>
        <Text style={[estilos.valorIndicador, { color: taxaEconomia !== null && taxaEconomia < 0 ? cores.perigo : cores.textoPrincipal }]}>
          {taxaEconomia === null ? '—' : `${taxaEconomia.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`}
        </Text>
      </View>
    </View>

    <View style={[estilos.melhorMes, { borderTopColor: cores.divisor }]}>
      <Text style={[estilos.rotulo, { color: cores.textoSecundario }]}>Melhor mês</Text>
      <Text style={[estilos.valorMelhorMes, { color: cores.textoPrincipal }]}>
        {periodoMelhorMes} · {melhorMes ? formatarReais(melhorMes.saldo) : '—'}
      </Text>
    </View>
  </View>;
}

const estilos = StyleSheet.create({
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
