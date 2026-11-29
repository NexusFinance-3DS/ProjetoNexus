import React, { createContext } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { paletas } from '../tema/paletas';
import { router } from 'expo-router';
import { useRoute } from '@react-navigation/native';
import Icon from '@expo/vector-icons/MaterialIcons';
import { useTema, useEstilosTema } from "../contextos/ContextoTema";
export const ContextoAlturaCabecalho = createContext(0);
const titulos = {
  'auth/login': 'Entrar',
  'auth/cadastro': 'Criar conta',
  'auth/criarSenha': 'Criar senha',
  'auth/recuperarSenha': 'Recuperar senha',
  'auth/novaSenha': 'Nova senha',
  'receita/novaReceita': 'Nova receita',
  'despesa/novaDespesa': 'Nova despesa',
  'menus/centralAjuda': 'Central de ajuda',
  'menus/meuCadastro': 'Meu cadastro',
  'menus/sobreApp': 'Sobre o app',
  configuracoes: 'Configurações',
  categoria: 'Categorias',
  painel: "Painel financeiro",
  fluxoFinanceiro: 'Fluxo financeiro',
  metas: 'Minhas metas',
  notificacoes: 'Notificações',
  perfil: 'Perfil',
};
export default function CabecalhoTela({
  onLayout: aoMedir
}) {
  const {
    cores
  } = useTema();
  const estilos = useEstilosTema(estilosPorTema);
  const rota = useRoute();
  const nome = rota.name.replace(/^\(tabs\)\//, '');
  const titulo = titulos[nome];
  // Início e boas-vindas já possuem seu próprio cabeçalho.
  if (!titulo) return null;
  function voltar() {
    if (router.canGoBack()) router.back();else router.replace(nome.startsWith('auth/') ? '/auth/boasVindas' : '/inicial');
  }
  return <View style={estilos.cabecalho} onLayout={aoMedir}>
      <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={voltar} style={({
      pressed
    }) => [estilos.voltar, pressed && estilos.pressionado]}>
        <Icon name="arrow-back" size={26} color={cores.textoPrincipal} />
      </Pressable>
      <Text accessibilityRole="header" style={estilos.titulo}>
        {titulo}
      </Text>
    </View>;
}
const estilosPorTema = {
  escuro: StyleSheet.create({
  cabecalho: {
    minHeight: 60,
    paddingHorizontal: 12,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  voltar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center'
  },
  pressionado: {
    backgroundColor: paletas.escuro.pressionado
  },
  titulo: {
    flex: 1,
    color: paletas.escuro.textoPrincipal,
    fontSize: 21,
    fontWeight: '600'
  }
  }),
  claro: StyleSheet.create({
  cabecalho: {
    minHeight: 60,
    paddingHorizontal: 12,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  voltar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center'
  },
  pressionado: {
    backgroundColor: paletas.claro.pressionado
  },
  titulo: {
    flex: 1,
    color: paletas.claro.textoPrincipal,
    fontSize: 21,
    fontWeight: '600'
  }
  }),
};
// Cabeçalho reutilizável das telas.
// Exibe título, subtítulo opcional e controles à direita usando os estilos fornecidos pelo tema.
// Contexto permite que telas que medem o cabeçalho compartilhem sua altura com a barra inferior.
// titulos associa o nome interno da rota ao texto exibido ao usuário.
// route.name identifica a rota atual; regex remove o prefixo interno (tabs).
// Se não houver título configurado, esta tela não mostra cabeçalho próprio.
