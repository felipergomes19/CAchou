/** Estatisticas — os cartões azuis do Perfil (publicações, perdidos, achados, devolvidos, comentários). */
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { api } from '@/lib/api';
import type { Estatisticas as DadosDeEstatisticas } from '@/lib/types';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';
import { Txt } from '../Txt';

function Numero({ valor, rotulo }: { valor: number; rotulo: string }) {
  const { c } = useTheme();
  return (
    <View style={[estilos.cartao, { backgroundColor: c.navy }]}>
      <Txt style={{ fontFamily: FONTS.brand, fontSize: 24, color: '#fff' }}>{valor}</Txt>
      <Txt style={{ fontSize: 11, color: 'rgba(255,255,255,0.85)' }} numberOfLines={1}>{rotulo}</Txt>
    </View>
  );
}

export function Estatisticas() {
  const [dados, setDados] = useState<DadosDeEstatisticas | null>(null);

  // busca os números toda vez que a aba Perfil volta a ficar visível
  useFocusEffect(
    useCallback(() => {
      api.estatisticas().then(setDados).catch(() => undefined);
    }, []),
  );

  return (
    <>
      <View style={estilos.linha}>
        <Numero valor={dados?.publicacoes ?? 0} rotulo="Publicações" />
        <Numero valor={dados?.perdidos ?? 0} rotulo="Perdidos" />
        <Numero valor={dados?.achados ?? 0} rotulo="Achados" />
      </View>
      <View style={estilos.linha}>
        <Numero valor={dados?.devolvidos ?? 0} rotulo="Devolvidos" />
        <Numero valor={dados?.comentarios ?? 0} rotulo="Comentários" />
      </View>
    </>
  );
}

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row', gap: 10 },
  cartao: { flex: 1, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 6, alignItems: 'center' },
});
