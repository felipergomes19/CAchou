/**
 * ABAS DE BAIXO — Início, Perfil e Ajustes.
 * Todas usam o cabeçalho azul (AppHeader) e a barra de abas azul-marinho.
 */
import { Tabs } from 'expo-router';
import React from 'react';
import { AppHeader } from '@/components/AppHeader';
import { Icon } from '@/components/Icon';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';

export default function AbasLayout() {
  const { c } = useTheme();

  return (
    <Tabs
      screenOptions={{
        header: () => <AppHeader />,
        sceneStyle: { backgroundColor: c.bg },
        tabBarActiveTintColor: '#ffffff',
        tabBarInactiveTintColor: 'rgba(255,255,255,0.6)',
        tabBarStyle: { backgroundColor: c.navy, borderTopColor: 'rgba(255,255,255,0.08)' },
        tabBarLabelStyle: { fontFamily: FONTS.bold, fontSize: 11.5 },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Início', tabBarIcon: ({ color }) => <Icon name="home" size={21} color={color} /> }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: ({ color }) => <Icon name="user" size={21} color={color} /> }} />
      <Tabs.Screen name="ajustes" options={{ title: 'Ajustes', tabBarIcon: ({ color }) => <Icon name="sliders" size={21} color={color} /> }} />
    </Tabs>
  );
}
