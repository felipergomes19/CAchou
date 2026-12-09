/**
 * AppHeader — a faixa azul-marinho no topo das telas de dentro do app.
 * Esquerda: logo + nome (toca para ir ao Início). Direita: sua foto (vai ao Perfil) e o botão "Postar".
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAuth } from '@/state/Auth';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { Logo } from './Logo';
import { Txt } from './Txt';

export function AppHeader() {
  const { c } = useTheme();
  const { usuario } = useAuth();
  const insets = useSafeAreaInsets(); // espaço da barra de status / notch

  return (
    <View style={[estilos.cabecalho, { backgroundColor: c.navy, paddingTop: insets.top + 8 }]}>
      <Pressable style={estilos.marca} onPress={() => router.navigate('/')} accessibilityRole="button" accessibilityLabel="Início">
        <Logo altura={40} />
        <View>
          <Txt style={estilos.nome}>Achou?</Txt>
          <Txt style={estilos.escola}>Etec Camargo Aranha</Txt>
        </View>
      </Pressable>

      <View style={estilos.direita}>
        <Pressable onPress={() => router.navigate('/perfil')} accessibilityRole="button" accessibilityLabel="Perfil">
          <Avatar nome={usuario?.nomeCompleto} fotoUrl={usuario?.fotoUrl} tamanho={34} />
        </Pressable>
        <Button titulo="Postar" icone="plus" pequeno onPress={() => router.push('/publicar')} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  cabecalho: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 10,
    shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  marca: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nome: { fontFamily: FONTS.brand, fontSize: 26, color: '#fff', textShadowColor: '#8099c8', textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 0 },
  escola: { fontFamily: FONTS.semi, fontSize: 11, color: 'rgba(255,255,255,0.8)', marginTop: -2 },
  direita: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
