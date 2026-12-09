/**
 * TEMA — guarda qual aparência o usuário escolheu e entrega as cores para o app inteiro.
 *
 * Qualquer componente pode fazer:   const { c } = useTheme();   e usar  c.bg, c.ink, c.red ...
 * A escolha (Automático / Claro / Escuro / Preto OLED) fica salva no celular.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { prefs } from '@/lib/storage';
import { black, dark, light, type Palette } from './colors';

export type Modo = 'auto' | 'light' | 'dark' | 'black';

/** As 4 opções da tela de Ajustes. */
export const MODOS: { modo: Modo; rotulo: string }[] = [
  { modo: 'auto', rotulo: 'Automático' },
  { modo: 'light', rotulo: 'Claro' },
  { modo: 'dark', rotulo: 'Escuro' },
  { modo: 'black', rotulo: 'Preto OLED' },
];

interface ValorDoTema {
  c: Palette;                    // as cores do tema atual
  modo: Modo;                    // a opção escolhida
  setModo: (m: Modo) => void;    // muda e salva a opção
}

const TemaContext = createContext<ValorDoTema>({ c: light, modo: 'auto', setModo: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const temaDoSistema = useColorScheme(); // 'light' ou 'dark', conforme o celular
  const [modo, setModoState] = useState<Modo>('auto');

  // ao abrir o app, recupera a escolha salva
  useEffect(() => {
    prefs.get('tema').then((salvo) => {
      if (salvo === 'auto' || salvo === 'light' || salvo === 'dark' || salvo === 'black') setModoState(salvo);
    });
  }, []);

  const setModo = useCallback((novo: Modo) => {
    setModoState(novo);
    prefs.set('tema', novo);
  }, []);

  // escolhe a paleta: no "automático", segue o tema do celular
  const c = useMemo(() => {
    if (modo === 'light') return light;
    if (modo === 'dark') return dark;
    if (modo === 'black') return black;
    return temaDoSistema === 'dark' ? dark : light;
  }, [modo, temaDoSistema]);

  const valor = useMemo(() => ({ c, modo, setModo }), [c, modo, setModo]);
  return <TemaContext.Provider value={valor}>{children}</TemaContext.Provider>;
}

export const useTheme = () => useContext(TemaContext);
