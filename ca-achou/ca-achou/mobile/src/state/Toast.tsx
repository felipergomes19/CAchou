/**
 * AVISOS (toasts) — a mensagenzinha que aparece por alguns segundos na parte de baixo da tela
 * (no celular, acima das abas; em telas grandes, perto da borda de baixo).
 *
 * Uso em qualquer tela:
 *   const { toast, erro } = useToast();
 *   toast('Item publicado!');   // aviso normal
 *   erro(e);                    // aviso vermelho com a mensagem de um erro da API
 */
import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLayout } from '@/hooks/useLayout';
import { ApiError } from '@/lib/api';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';

interface ValorDoToast {
  toast: (mensagem: string) => void;
  erro: (e: unknown) => void;
}

const ToastContext = createContext<ValorDoToast>({ toast: () => {}, erro: () => {} });

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { celular } = useLayout();
  const [aviso, setAviso] = useState<{ texto: string; ehErro: boolean } | null>(null);
  const [opacidade] = useState(() => new Animated.Value(0)); // 0 = invisível, 1 = visível
  const cronometro = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mostrar = useCallback((texto: string, ehErro: boolean) => {
    if (cronometro.current) clearTimeout(cronometro.current);
    setAviso({ texto, ehErro });

    // aparece suavemente...
    Animated.timing(opacidade, { toValue: 1, duration: 180, useNativeDriver: true }).start();

    // ...e some sozinho (erros ficam um pouco mais na tela)
    cronometro.current = setTimeout(() => {
      Animated.timing(opacidade, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => setAviso(null));
    }, ehErro ? 4500 : 3000);
  }, [opacidade]);

  const toast = useCallback((mensagem: string) => mostrar(mensagem, false), [mostrar]);

  const erro = useCallback((e: unknown) => {
    mostrar(e instanceof ApiError ? e.message : 'Algo deu errado. Tente novamente.', true);
  }, [mostrar]);

  return (
    <ToastContext.Provider value={{ toast, erro }}>
      {children}
      {aviso && (
        <Animated.View pointerEvents="none" style={[estilos.area, { bottom: celular ? insets.bottom + 90 : 32, opacity: opacidade }]}>
          <View
            style={[
              estilos.caixa,
              aviso.ehErro ? { backgroundColor: '#b00007' } : { backgroundColor: c.navy, borderColor: c.sh, borderWidth: 1 },
            ]}>
            <Text style={estilos.texto}>{aviso.texto}</Text>
          </View>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

const estilos = StyleSheet.create({
  area: { position: 'absolute', left: 16, right: 16, alignItems: 'center', zIndex: 999 },
  caixa: { borderRadius: 14, paddingVertical: 12, paddingHorizontal: 20, maxWidth: 520, elevation: 8 },
  texto: { color: '#fff', fontFamily: FONTS.bold, fontSize: 13.5, textAlign: 'center' },
});
