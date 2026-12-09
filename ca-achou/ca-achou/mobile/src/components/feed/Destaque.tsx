/** Destaque — o cartão azul no topo do feed, com os botões "Perdi um item" e "Achei um item". */
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from '../Button';
import { Txt } from '../Txt';

export function Destaque() {
  const { c } = useTheme();

  return (
    <View style={[estilos.cartao, { backgroundColor: c.navy }]}>
      <Txt style={estilos.titulo}>Perdeu algo na escola? Achou no corredor?</Txt>
      <Txt style={estilos.texto}>Poste, comente e ajude a devolver. A comunidade da Etec Camargo Aranha colabora unida.</Txt>
      <View style={estilos.botoes}>
        <Button titulo="Perdi um item" icone="plus" pequeno onPress={() => router.push({ pathname: '/publicar', params: { tipo: 'PERDI' } })} />
        <Button titulo="Achei um item" icone="plus" tipo="white" pequeno onPress={() => router.push({ pathname: '/publicar', params: { tipo: 'ACHEI' } })} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: { borderRadius: 20, padding: 20, gap: 8 },
  titulo: { fontFamily: FONTS.brand, fontSize: 23, color: '#fff', lineHeight: 28 },
  texto: { fontFamily: FONTS.body, fontSize: 14, color: 'rgba(255,255,255,0.88)' },
  botoes: { flexDirection: 'row', gap: 10, marginTop: 4 },
});
