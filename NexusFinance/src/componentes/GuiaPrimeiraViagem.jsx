import React, { useEffect, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import Icon from '@expo/vector-icons/MaterialIcons';
import { useEstilosApp } from '../style/style';

const PASSOS = [
  ['Seu dinheiro em um só lugar', 'O saldo reúne suas contas e os lançamentos confirmados. Use o ícone do olho para ocultar os valores.'],
  ['Registre seu dia a dia', 'Em Ações rápidas, adicione seu salário e despesas como mercado, transporte e aluguel. Lançamentos pendentes entram na previsão.'],
  ['Acompanhe sua economia por dia', 'O cartão em destaque divide o resultado do mês pelos dias decorridos. Um valor negativo indica que você gastou mais do que recebeu.'],
  ['Transforme saldo em conquistas', 'Defina o valor de um objetivo em Metas. O progresso acompanha seu saldo automaticamente e pode diminuir com as despesas. Todas as metas usam o mesmo saldo.'],
];
export default function GuiaPrimeiraViagem({ usuarioId }) {
  const { cores } = useEstilosApp();
  const [passo, setPasso] = useState(null);
  const [aviso, setAviso] = useState('');
  const chave = `nexus_guia_v1_${usuarioId}`;
  useEffect(() => {
    let ativo = true;
    setPasso(null);
    if (!usuarioId) return undefined;
    (async () => {
      try {
        const visto = Platform.OS === 'web' ? localStorage.getItem(chave) : await SecureStore.getItemAsync(chave);
        if (ativo && !visto) setPasso(0);
      } catch { if (ativo) setPasso(0); }
    })();
    return () => { ativo = false; };
  }, [chave, usuarioId]);
  async function concluir() {
    try {
      if (Platform.OS === 'web') localStorage.setItem(chave, 'concluido');
      else await SecureStore.setItemAsync(chave, 'concluido');
      setPasso(null);
      setAviso('');
    } catch { setAviso('Não foi possível salvar sua preferência. Tente novamente.'); }
  }
  const botao = { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 };
  if (passo === null) return <Pressable accessibilityRole="button" onPress={() => setPasso(0)} style={{ ...botao, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
    <Icon name="chat-bubble-outline" size={19} color={cores.textoLink} /><Text style={{ color: cores.textoLink, fontWeight: '700' }}>Guia de primeira viagem</Text>
  </Pressable>;
  return <View style={{ marginBottom: 22 }}>
    <View style={{ width: 18, height: 18, backgroundColor: cores.primariaSuave, transform: [{ rotate: '45deg' }], marginLeft: 24, marginBottom: -10 }} />
    <View style={{ backgroundColor: cores.primariaSuave, borderColor: cores.primaria, borderWidth: 1, borderRadius: 20, padding: 20 }}>
      <Text style={{ color: cores.textoLink, fontSize: 12, fontWeight: '700', marginBottom: 8 }}>PRIMEIRA VIAGEM · {passo + 1} DE {PASSOS.length}</Text>
      <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={{ color: cores.textoPrincipal, fontSize: 19, fontWeight: '800' }}>{PASSOS[passo][0]}</Text>
      <Text style={{ color: cores.textoSecundario, lineHeight: 22, marginTop: 10 }}>{PASSOS[passo][1]}</Text>
      {aviso ? <Text accessibilityRole="alert" style={{ color: cores.perigo }}>{aviso}</Text> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 12 }}>
        <Pressable accessibilityRole="button" onPress={concluir} style={botao}><Text style={{ color: cores.textoSecundario }}>Pular guia</Text></Pressable>
        {passo > 0 ? <Pressable accessibilityRole="button" onPress={() => setPasso(passo - 1)} style={botao}><Text style={{ color: cores.textoLink }}>Voltar</Text></Pressable> : null}
        <Pressable accessibilityRole="button" onPress={passo === PASSOS.length - 1 ? concluir : () => setPasso(passo + 1)} style={{ ...botao, borderRadius: 12, backgroundColor: cores.primaria }}><Text style={{ color: cores.sobrePrimaria, fontWeight: '700' }}>{passo === PASSOS.length - 1 ? 'Começar' : 'Próximo'}</Text></Pressable>
      </View>
    </View>
  </View>;
}
