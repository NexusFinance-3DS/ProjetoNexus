import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useEstilosApp } from '../style/style';

const estilos = StyleSheet.create({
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
export default function CartaoPainel({ children, style, ...props }) {
  const { cores } = useEstilosApp();

  // props permite repassar accessibilityLabel, testID e outras propriedades nativas ao View.
  // style é aplicado por último para permitir ajustes locais.
  return <View {...props} style={[estilos.card, { borderColor: cores.borda, backgroundColor: cores.superficie }, style]}>{children}</View>;
}
