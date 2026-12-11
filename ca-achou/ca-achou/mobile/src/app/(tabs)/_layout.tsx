/**
 * ABAS — Início, Mensagens, Perfil e Ajustes.
 *
 * O cabeçalho azul (AppHeader) fica em cima de tudo. A navegação muda com o tamanho da tela (useLayout):
 *   celular → abas azul-marinho embaixo (como sempre);
 *   médio/largo → menu lateral (NavLateral) e conteúdo centralizado, com largura máxima.
 */
import { Tabs } from 'expo-router';
import { BottomTabBar } from 'expo-router/js-tabs';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { Icon } from '@/components/Icon';
import { NavLateral } from '@/components/NavLateral';
import { LARGURA_MAXIMA, useLayout } from '@/hooks/useLayout';
import { useNaoLidas } from '@/hooks/useNaoLidas';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';

export default function AbasLayout() {
  const { c } = useTheme();
  const { grande, medio } = useLayout();
  const naoLidas = useNaoLidas();

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <AppHeader />
      <View style={[estilos.corpo, grande && estilos.centralizado]}>
        <Tabs
          tabBar={(props) => (grande ? <NavLateral {...props} compacto={medio} /> : <BottomTabBar {...props} />)}
          screenOptions={{
            headerShown: false,
            tabBarPosition: grande ? 'left' : 'bottom',
            sceneStyle: { backgroundColor: c.bg },
            tabBarActiveTintColor: '#ffffff',
            tabBarInactiveTintColor: 'rgba(255,255,255,0.6)',
            tabBarStyle: { backgroundColor: c.navy, borderTopColor: 'rgba(255,255,255,0.08)' },
            tabBarLabelStyle: { fontFamily: FONTS.bold, fontSize: 11.5 },
            tabBarBadgeStyle: { backgroundColor: c.red, color: '#fff', fontFamily: FONTS.extra },
          }}>
          <Tabs.Screen name="index" options={{ title: 'Início', tabBarIcon: ({ color }) => <Icon name="home" size={21} color={color} /> }} />
          <Tabs.Screen
            name="mensagens"
            options={{
              title: 'Mensagens',
              tabBarBadge: naoLidas > 0 ? naoLidas : undefined,
              tabBarIcon: ({ color }) => <Icon name="message-circle" size={21} color={color} />,
            }}
          />
          <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: ({ color }) => <Icon name="user" size={21} color={color} /> }} />
          <Tabs.Screen name="ajustes" options={{ title: 'Ajustes', tabBarIcon: ({ color }) => <Icon name="sliders" size={21} color={color} /> }} />
        </Tabs>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  corpo: { flex: 1 },
  centralizado: { width: '100%', maxWidth: LARGURA_MAXIMA, alignSelf: 'center' },
});
