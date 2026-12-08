import GuiaPrimeiraViagem from '../../componentes/GuiaPrimeiraViagem';
import AvatarPerfil from '../../componentes/AvatarPerfil';
import { TelaAnimada } from "../../componentes/TelaAnimada";
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import Icon from '@expo/vector-icons/MaterialIcons';
import Animated, { FadeInDown, FadeInUp, useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useEstilosApp } from "../../style/style";
import BarraNavegacao from "../../componentes/BarraNavegacao";
import { apiAutenticada, formatarReais } from "../../servicos/financeiro";
import { useResumoFinanceiro } from "../../ganchos/useResumoFinanceiro";
import { useSessao } from "../../contextos/ContextoSessao";

// Tela inicial autenticada.
// Resume saldo, metas e atividades recentes e oferece atalhos para receitas e despesas.

// obterSaudacao usa o horário local para escolher Bom dia, Boa tarde ou Boa noite.
// CartaoResumo encapsula ícone, título, valor, comparação e animação de pressão.
// useFocusEffect recarrega metas toda vez que o usuário volta à tela.

function obterSaudacao() {
  const hora = new Date().getHours();
  if (hora < 12) return 'Bom dia';
  if (hora < 18) return 'Boa tarde';
  return 'Boa noite';
}

function CartaoResumo({
  icone,
  corIcone,
  fundoIcone,
  titulo,
  valor,
  comparacao,
  corComparacao,
  aoPressionar,
  atraso = 0,
  largura = '100%'
}) {
  const { estilosInicio: estilos } = useEstilosApp();
  const escala = useSharedValue(1);
  const estiloAnimado = useAnimatedStyle(() => ({
    transform: [{ scale: escala.value }]
  }));

  return (
    <Animated.View entering={FadeInDown.delay(atraso).duration(400).springify()} style={[{ width: '100%' }, estiloAnimado]}>
      <Pressable
        onPressIn={() => {
          escala.value = withSpring(0.95, { damping: 12, stiffness: 220 });
        }}
        onPressOut={() => {
          escala.value = withSpring(1, { damping: 10, stiffness: 200 });
        }}
        onPress={aoPressionar}
      >
        <CartaoPainel style={{ width: largura, minHeight: 150, justifyContent: 'flex-start' }}>
          <View style={[estilos.cartaoIconeSelo, { backgroundColor: fundoIcone }]}>
            <Icon name={icone} size={22} color={corIcone} />
          </View>

          <Text style={estilos.cartaoTitulo}>{titulo}</Text>
          <Text style={estilos.cartaoValor}>{valor}</Text>

          {comparacao ? (
            <Text style={[estilos.cartaoComparacao, { color: corComparacao }]}>
              {comparacao}
            </Text>
          ) : null}
        </CartaoPainel>
      </Pressable>
    </Animated.View>
  );
}

export default function Inicial() {
  const {
    estilosInicio: estilos,
    cores,
    gradientes,
    estilosCompartilhados
  } = useEstilosApp();
  const [saldoVisivel, setSaldoVisivel] = useState(true);
  const [metas, setMetas] = useState([]);
  const [erroMetas, setErroMetas] = useState('');
  const [carregandoMetas, setCarregandoMetas] = useState(true);
  const { usuario } = useSessao();
  const { dados, erro, carregando, recarregar } = useResumoFinanceiro();

  useFocusEffect(useCallback(() => {
    let ativo = true;
    setCarregandoMetas(true);

    apiAutenticada('/metas')
      .then(resposta => {
        if (ativo) {
          setMetas(Array.isArray(resposta?.metas) ? resposta.metas : []);
          setErroMetas('');
        }
      })
      .catch(falha => {
        if (ativo) {
          setErroMetas(falha.message || 'Não foi possível carregar suas metas.');
        }
      })
      .finally(() => {
        if (ativo) setCarregandoMetas(false);
      });

    return () => { ativo = false; };
  }, []));

  const valorFormatado = valor => saldoVisivel ? formatarReais(valor) : '••••••';
  const totais = dados.atual || { totalReceitas: 0, totalDespesas: 0, saldo: 0 };
  const renda = totais.totalReceitas || 0;
  const despesa = totais.totalDespesas || 0;
  const taxaEconomia = Number(renda) > 0 ? Number(totais.saldo) / Number(renda) * 100 : null;
  const variacaoDespesas = dados.variacaoDespesas?.percentual;
  const temComparacaoDespesas = typeof variacaoDespesas === 'number' && Number.isFinite(variacaoDespesas);
  const maiorCategoria = (dados.categorias || []).filter(item => Number(item.valor) > 0)
    .reduce((maior, item) => !maior || Number(item.valor) > Number(maior.valor) ? item : maior, null);
  const participacaoCategoria = maiorCategoria && Number(despesa) > 0 ? Number(maiorCategoria.valor) / Number(despesa) * 100 : 0;
  const formatarPercentual = valor => `${valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;

  const metasProximas = metas
    .map(meta => ({
      ...meta,
      progresso: Number(meta.objetivo) > 0 ? Math.min(100, Math.max(0, Number(meta.atual || 0) / Number(meta.objetivo) * 100)) : 0,
    }))
    .filter(meta => meta.status !== 'cancelada' && meta.status !== 'concluida' && meta.progresso < 100)
    .sort((a, b) => b.progresso - a.progresso)
    .slice(0, 3);


  return (
    <TelaAnimada style={estilos.recipiente}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={estilosCompartilhados.espacamentoInferior130}>
        <View style={estilos.cabecalho}>
          <Animated.View entering={FadeInUp.duration(400)} style={estilosCompartilhados.telaCabecalhoLinha}>
            <Pressable onPress={() => router.push('/perfil')} style={estilos.perfilContaine}>
              <View style={estilos.perfilCirculo}>
                <AvatarPerfil foto={usuario?.fotoPerfil} tamanho={36} cor={cores.primaria} />
              </View>

              <View style={estilos.perfilInformacoes}>
                <Text style={estilos.saudacaoRotulo}>{obterSaudacao()},</Text>
                <Text style={estilos.nome} numberOfLines={1}>{usuario?.nome || 'Usuário'}</Text>
              </View>
            </Pressable>

            <Pressable style={estilos.sinoBotao} onPress={() => router.push('/notificacoes')}>
              <Icon name="notifications-none" size={22} color={cores.textoPrincipal} />
            </Pressable>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(80).duration(400)}>
            <Pressable onPress={() => router.push('/fluxoFinanceiro')}>
              <LinearGradient
                colors={gradientes.brand}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={estilos.saldoRecipiente}
              >
                <View style={estilos.saldoSuperiorLinha}>
                  <Text style={estilos.tituloSaldo}>Saldo disponível</Text>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={saldoVisivel ? 'Ocultar valores' : 'Mostrar valores'}
                    hitSlop={10}
                    onPress={e => {
                      e.stopPropagation?.();
                      setSaldoVisivel(v => !v);
                    }}
                  >
                    <Icon name={saldoVisivel ? 'visibility' : 'visibility-off'} size={20} color={cores.sobrePrimaria} />
                  </Pressable>
                </View>

                <Text style={estilos.valor}>
                  {carregando ? 'Carregando...' : erro ? 'Indisponível' : valorFormatado(dados.saldoDisponivel)}
                </Text>

                <View style={estilos.saldoRodapeLinha}>
                  <Icon name="swap-horiz" size={16} color={cores.sobrePrimaria} />
                  <Text style={estilos.saldoRodapeTexto}>Toque para ver o fluxo financeiro</Text>
                </View>
              </LinearGradient>
            </Pressable>
          </Animated.View>
        </View>

        <View style={estilos.conteudo}>
          <GuiaPrimeiraViagem usuarioId={usuario?.id} />
          {carregando ? <ActivityIndicator accessibilityLabel="Carregando resumo financeiro" color={cores.primaria} /> : null}

          {erro ? (
            <View>
              <Text style={estilosCompartilhados.erroTexto}>{erro}</Text>
              <Pressable accessibilityRole="button" onPress={recarregar} style={{ minHeight: 44, justifyContent: 'center' }}>
                <Text style={{ color: cores.textoLink }}>Tentar novamente</Text>
              </Pressable>
            </View>
          ) : null}

          {!carregando && !erro ? (
            <>
              <View style={{ padding: 22, borderRadius: 24, backgroundColor: cores.sucessoSuave, borderWidth: 1, borderColor: cores.sucesso, marginBottom: 24 }}>
                <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                  <Icon name="savings" size={28} color={cores.sucesso} />
                  <Text accessibilityRole="header" style={{ color: cores.textoPrincipal, fontSize: 20, fontWeight: '800' }}>Economia por dia</Text>
                </View>
                <Text style={{ color: Number(dados.economiaDiaria?.valor) < 0 ? cores.perigo : cores.sucesso, fontSize: 38, fontWeight: '800', marginTop: 14 }}>{valorFormatado(dados.economiaDiaria?.valor || 0)}</Text>
                <Text style={{ color: cores.textoPrincipal, fontSize: 14, marginTop: 6, fontWeight: '600' }}>Média diária neste mês</Text>
                <Text style={{ color: cores.textoSecundario, fontSize: 12, lineHeight: 19, marginTop: 8 }}>Receitas menos despesas confirmadas do mês, divididas pelos {dados.economiaDiaria?.dias || 1} dias decorridos. Não é uma previsão.</Text>
                {saldoVisivel && Number(dados.economiaDiaria?.valor) < 0 ? <Text style={{ color: cores.perigo, marginTop: 8 }}>Suas despesas superaram as receitas neste mês.</Text> : null}
              </View>
              <Text style={estilos.titulo}>Visão Rápida</Text>
              <Text style={estilosCompartilhados.suaveLegenda}>Realizado no mês até hoje</Text>

              <View style={{ flexDirection: 'row', gap: 12, marginTop: 12, alignItems: 'stretch' }}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <CartaoResumo
                    atraso={80}
                    icone="arrow-upward"
                    corIcone={cores.sucesso}
                    fundoIcone={cores.sucessoSuave}
                    titulo="Receitas realizadas"
                    valor={valorFormatado(renda)}
                    aoPressionar={() => router.push({ pathname: '/fluxoFinanceiro', params: { aba: 'Receitas' } })}
                  />
                </View>

                <View style={{ flex: 1, minWidth: 0 }}>
                  <CartaoResumo
                    atraso={120}
                    icone="arrow-downward"
                    corIcone={cores.perigo}
                    fundoIcone={cores.perigoSuave}
                    titulo="Despesas realizadas"
                    valor={valorFormatado(despesa)}
                    aoPressionar={() => router.push({ pathname: '/fluxoFinanceiro', params: { aba: 'Despesas' } })}
                  />
                </View>
              </View>

              <CartaoPainel style={{ marginTop: 18 }}>
                <Text style={{ color: cores.textoPrincipal, fontSize: 17, fontWeight: '700', marginBottom: 14 }}>Ações rápidas</Text>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  {[
                    { icone: 'add-circle-outline', titulo: 'Nova receita', rota: '/receita/novaReceita', cor: cores.sucesso, fundo: cores.sucessoSuave },
                    { icone: 'remove-circle-outline', titulo: 'Nova despesa', rota: '/despesa/novaDespesa', cor: cores.perigo, fundo: cores.perigoSuave },
                    { icone: 'insights', titulo: 'Ver painel', rota: '/painel', cor: cores.primaria, fundo: cores.primariaSuave },
                  ].map(acao => (
                    <Pressable
                      key={acao.titulo}
                      accessibilityRole="button"
                      onPress={() => router.push(acao.rota)}
                      style={{ flex: 1, minHeight: 92, alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 16, backgroundColor: acao.fundo, paddingHorizontal: 6, paddingVertical: 10 }}
                    >
                      <Icon name={acao.icone} size={23} color={acao.cor} />
                      <Text style={{ color: cores.textoPrincipal, fontSize: 11, fontWeight: '600', textAlign: 'center' }}>{acao.titulo}</Text>
                    </Pressable>
                  ))}
                </View>
              </CartaoPainel>

              <Animated.View entering={FadeInDown.delay(200).duration(400)} style={{ marginTop: 16 }}>
                <CartaoPainel>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: cores.textoPrincipal, fontSize: 18, lineHeight: 24, fontWeight: '800' }}>Próximas conquistas</Text>
                      <Text style={{ color: cores.textoSecundario, fontSize: 12, lineHeight: 18, marginTop: 3 }}>Progresso automático pelo saldo atual</Text>
                    </View>

                    <Pressable
                      accessibilityRole="button"
                      onPress={() => router.push('/metas')}
                      style={{ minHeight: 40, paddingHorizontal: 12, borderRadius: 999, backgroundColor: cores.primariaSuave, flexDirection: 'row', alignItems: 'center', gap: 5 }}
                    >
                      <Text style={{color: cores.primaria, fontSize: 12, fontWeight: '700', textAlign: 'center'}}>Ver todas</Text>
                      <Icon name="arrow-forward" size={15} color={cores.primaria} />
                    </Pressable>
                  </View>

                  {carregandoMetas ? <ActivityIndicator accessibilityLabel="Carregando metas" color={cores.primaria} /> : null}
                  {erroMetas && metas.length === 0 ? <Text style={estilosCompartilhados.erroTexto}>{erroMetas}</Text> : null}

                  {metasProximas.length ? (
                    metasProximas.map((meta, index) => (
                      <Pressable
                        key={meta.id || `${meta.nome}-${index}`}
                        accessibilityRole="button"
                        accessibilityLabel={`Abrir meta ${meta.nome}, ${Math.round(meta.progresso)} por cento concluída`}
                        onPress={() => router.push('/metas')}
                        style={{ paddingVertical: 13, borderTopWidth: index === 0 ? 0 : 1, borderTopColor: cores.divisor }}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                          <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: cores.primariaSuave, alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ color: cores.textoLink, fontSize: 13, fontWeight: '800' }}>{index + 1}</Text>
                          </View>

                          <View style={{ flex: 1, minWidth: 0 }}>
                            <Text numberOfLines={1} style={{ color: cores.textoPrincipal, fontSize: 14, fontWeight: '700' }}>{meta.nome}</Text>
                            <Text style={{ color: cores.textoSecundario, fontSize: 11, marginTop: 3 }}>{valorFormatado(meta.atual)} de {valorFormatado(meta.objetivo)}</Text>
                          </View>

                          <View style={{ paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999, backgroundColor: cores.primariaSuave }}>
                            <Text style={{ color: cores.textoLink, fontSize: 11, fontWeight: '800' }}>{saldoVisivel ? `${Math.round(meta.progresso)}%` : '•••'}</Text>
                          </View>
                        </View>

                        <View style={{ height: 7, marginTop: 11, marginLeft: 44, borderRadius: 5, backgroundColor: cores.superficieElevada, overflow: 'hidden' }}>
                          <View style={{ width: `${saldoVisivel ? meta.progresso : 0}%`, height: '100%', borderRadius: 5, backgroundColor: cores.primaria }} />
                        </View>

                        <Text style={{ color: cores.textoSecundario, fontSize: 10, marginTop: 5, marginLeft: 44 }}>
                          {valorFormatado(Math.max(0, Number(meta.objetivo) - Number(meta.atual || 0)))} para concluir
                        </Text>
                      </Pressable>
                    ))
                  ) : !erroMetas && !carregandoMetas ? (
                    <View style={{ alignItems: 'center', paddingVertical: 20 }}>
                      <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: cores.primariaSuave, alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
                        <Icon name="flag" size={24} color={cores.primaria} />
                      </View>
                      <Text style={{ color: cores.textoPrincipal, fontSize: 14, fontWeight: '700' }}>Nenhuma meta em andamento</Text>
                      <Text style={{ color: cores.textoSecundario, fontSize: 12, textAlign: 'center', marginTop: 4 }}>
                        Crie uma meta e acompanhe seu progresso por aqui.
                      </Text>
                      <Pressable accessibilityRole="button" onPress={() => router.push('/metas')} style={{ minHeight: 42, justifyContent: 'center', paddingHorizontal: 12 }}>
                        <Text style={{ color: cores.textoLink, fontSize: 13, fontWeight: '700' }}>Criar primeira meta</Text>
                      </Pressable>
                    </View>
                  ) : null}
                </CartaoPainel>
              </Animated.View>
              <Animated.View entering={FadeInDown.delay(240).duration(400)} style={{ marginTop: 16 }}>
                <View style={[estilosCartaoPainel.card, { borderColor: cores.borda, backgroundColor: cores.superficie }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: cores.primariaSuave, alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="insights" size={20} color={cores.primaria} />
                    </View>
                    <Text accessibilityRole="header" style={{ flex: 1, color: cores.textoPrincipal, fontSize: 18, lineHeight: 24, fontWeight: '800' }}>Seu mês em resumo</Text>
                  </View>

                  {[
                    { titulo: 'Resultado do mês', descricao: 'Receitas menos despesas realizadas', valor: totais.saldo, destacar: true },
                    { titulo: 'Saldo previsto', descricao: 'No fim do mês, com os lançamentos previstos', valor: dados.saldoPrevisto, destacar: false },
                  ].map(item => (
                    <View key={item.titulo} style={{ paddingVertical: 12 }}>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                        <Text style={{ color: cores.textoPrincipal, fontSize: 14, fontWeight: '600' }}>{item.titulo}</Text>
                        <Text style={{ color: !saldoVisivel || Number(item.valor) === 0 ? cores.textoPrincipal : Number(item.valor) < 0 ? cores.perigo : item.destacar ? cores.sucesso : cores.textoLink, fontSize: 20, fontWeight: '800', flexShrink: 1 }}>
                          {valorFormatado(item.valor)}
                        </Text>
                      </View>
                      <Text style={{ color: cores.textoSecundario, fontSize: 12, lineHeight: 18, marginTop: 4 }}>{item.descricao}</Text>
                    </View>
                  ))}

                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4, marginBottom: 14 }}>
                    <View style={{ flexGrow: 1, flexBasis: 135, minWidth: 0, padding: 12, borderRadius: 14, backgroundColor: cores.superficieElevada }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Icon name="savings" size={17} color={cores.textoLink} />
                        <Text style={{ flex: 1, color: cores.textoSecundario, fontSize: 12, fontWeight: '600' }}>Taxa de economia</Text>
                      </View>
                      <Text style={{ color: !saldoVisivel || taxaEconomia === null || taxaEconomia === 0 ? cores.textoPrincipal : taxaEconomia < 0 ? cores.perigo : cores.sucesso, fontSize: 22, fontWeight: '800', marginTop: 8 }}>
                        {!saldoVisivel ? '••••' : taxaEconomia === null ? '—' : formatarPercentual(taxaEconomia)}
                      </Text>
                      <Text style={{ color: cores.textoSecundario, fontSize: 11, lineHeight: 16, marginTop: 4 }}>
                        {!saldoVisivel ? 'Receita restante após as despesas' : taxaEconomia === null ? 'Sem receitas para calcular' : taxaEconomia < 0 ? 'As despesas superaram as receitas' : 'Da receita restou após as despesas'}
                      </Text>
                    </View>
                    <View style={{ flexGrow: 1, flexBasis: 135, minWidth: 0, padding: 12, borderRadius: 14, backgroundColor: cores.superficieElevada }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Icon name="compare-arrows" size={17} color={cores.textoLink} />
                        <Text style={{ flex: 1, color: cores.textoSecundario, fontSize: 12, fontWeight: '600' }}>Variação dos gastos</Text>
                      </View>
                      <Text style={{ color: !saldoVisivel || !temComparacaoDespesas || variacaoDespesas === 0 ? cores.textoPrincipal : variacaoDespesas > 0 ? cores.perigo : cores.sucesso, fontSize: 22, fontWeight: '800', marginTop: 8 }}>
                        {!saldoVisivel ? '••••' : !temComparacaoDespesas ? '—' : `${variacaoDespesas > 0 ? '+' : ''}${formatarPercentual(variacaoDespesas)}`}
                      </Text>
                      <Text style={{ color: cores.textoSecundario, fontSize: 11, lineHeight: 16, marginTop: 4 }}>
                        {!saldoVisivel || temComparacaoDespesas ? 'Vs. mesmo período do mês anterior' : 'Sem base no mês anterior'}
                      </Text>
                    </View>
                  </View>

                  <View style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: cores.divisor }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                      <Icon name="pie-chart-outline" size={17} color={cores.textoLink} />
                      <Text style={{ color: cores.textoSecundario, fontSize: 12, fontWeight: '600' }}>Maior gasto por categoria</Text>
                    </View>
                    {!saldoVisivel ? <Text style={{ color: cores.textoPrincipal, fontSize: 16 }}>••••••</Text> : maiorCategoria ? <>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}>
                        <Text style={{ color: cores.textoPrincipal, fontSize: 14, fontWeight: '700', flexShrink: 1 }}>{maiorCategoria.nome}</Text>
                        <Text style={{ color: cores.textoPrincipal, fontSize: 15, fontWeight: '800' }}>{valorFormatado(maiorCategoria.valor)}</Text>
                      </View>
                      <View style={{ height: 5, borderRadius: 4, overflow: 'hidden', backgroundColor: cores.superficieElevada, marginTop: 10 }}>
                        <View style={{ height: '100%', width: `${Math.min(100, Math.max(0, participacaoCategoria))}%`, backgroundColor: cores.primaria, borderRadius: 4 }} />
                      </View>
                      <Text style={{ color: cores.textoSecundario, fontSize: 11, lineHeight: 16, marginTop: 5 }}>{formatarPercentual(participacaoCategoria)} das despesas realizadas no mês</Text>
                    </> : <Text style={{ color: cores.textoSecundario, fontSize: 12, lineHeight: 18 }}>Nenhuma despesa realizada neste mês.</Text>}
                  </View>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Ver painel financeiro completo"
                    onPress={() => router.push('/painel')}
                    style={{ minHeight: 48, marginTop: 4, paddingTop: 10, borderTopWidth: 1, borderTopColor: cores.divisor, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
                  >
                    <Text style={{ color: cores.textoLink, fontSize: 13, fontWeight: '700', flex: 1 }}>Ver painel completo</Text>
                    <Icon name="arrow-forward" size={18} color={cores.textoLink} />
                  </Pressable>
                </View>
              </Animated.View>
            </>
          ) : null}
        </View>
      </ScrollView>

      <BarraNavegacao />
    </TelaAnimada>
  );
}


// Estrutura visual local dos cartões que permanecem no início da página.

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
