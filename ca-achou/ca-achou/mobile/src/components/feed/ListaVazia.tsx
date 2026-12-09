/** ListaVazia — o que o feed mostra enquanto carrega ("rodando") ou quando nada foi encontrado. */
import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon } from '../Icon';
import { Txt } from '../Txt';

export function ListaVazia({ carregando }: { carregando: boolean }) {
  const { c } = useTheme();

  if (carregando) return <ActivityIndicator style={{ marginTop: 32 }} color={c.accent} size="large" />;

  return (
    <View style={[estilos.caixa, { backgroundColor: c.card, borderColor: c.line }]}>
      <Icon name="search" size={40} color={c.mute} />
      <Txt v="boxTitle">Nenhum item encontrado.</Txt>
      <Txt v="muted" style={{ textAlign: 'center' }}>Tente alterar os filtros ou publique um novo anúncio.</Txt>
    </View>
  );
}

const estilos = StyleSheet.create({
  caixa: { alignItems: 'center', gap: 8, padding: 36, borderRadius: 20, borderWidth: 2, borderStyle: 'dashed' },
});
