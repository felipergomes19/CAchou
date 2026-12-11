/**
 * LAYOUT RAIZ — é a primeira coisa que roda quando o app abre.
 *
 * Aqui acontece:
 *   1) as fontes são carregadas;
 *   2) os "provedores" (tema, avisos, login) envolvem o app inteiro;
 *   3) o "Portão" leva para o login (sem sessão) ou para o feed (com sessão).
 *
 * Telas do app (pastas/arquivos em src/app):  login · (tabs)/index, mensagens, perfil, ajustes · conversa/[id] · publicar
 */
import { Archivo_800ExtraBold } from '@expo-google-fonts/archivo/800ExtraBold';
import { Archivo_900Black_Italic } from '@expo-google-fonts/archivo/900Black_Italic';
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '@/state/Auth';
import { ToastProvider } from '@/state/Toast';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';

// mantém a tela de abertura (splash) visível até tudo estar pronto
SplashScreen.preventAutoHideAsync();

/** Leva para o login quando não há sessão e para o feed quando há. Também monta a navegação. */
function Portao({ fontesProntas }: { fontesProntas: boolean }) {
  const { usuario, carregando } = useAuth();
  const { c } = useTheme();
  const segmentos = useSegments(); // em qual tela estamos agora
  const router = useRouter();

  useEffect(() => {
    if (carregando || !fontesProntas) return;

    const estaNoLogin = segmentos[0] === 'login';
    if (!usuario && !estaNoLogin) router.replace('/login');
    else if (usuario && estaNoLogin) router.replace('/');
  }, [usuario, carregando, fontesProntas, segmentos, router]);

  // tudo pronto: esconde a splash
  useEffect(() => {
    if (!carregando && fontesProntas) SplashScreen.hideAsync();
  }, [carregando, fontesProntas]);

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="conversa/[id]" />
        <Stack.Screen name="publicar" options={{ presentation: 'modal' }} />
      </Stack>
    </>
  );
}

function Raiz() {
  const [fontesCarregadas, erroNasFontes] = useFonts({
    Archivo_800ExtraBold,
    Archivo_900Black_Italic,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  return (
    <ToastProvider>
      <AuthProvider>
        {/* se as fontes falharem, o app abre mesmo assim com a fonte padrão */}
        <Portao fontesProntas={fontesCarregadas || !!erroNasFontes} />
      </AuthProvider>
    </ToastProvider>
  );
}

export default function Layout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Raiz />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
