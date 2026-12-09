/**
 * Txt — o "Text" do app, já com as fontes e cores do CAchou?.
 *
 * Use o prop `v` (variante) para escolher o estilo:
 *   <Txt v="title">Título</Txt>   <Txt v="muted">texto cinza</Txt>   <Txt v="error">erro</Txt>
 * Sem `v`, é texto comum. Dá para ajustar com `style`, como em qualquer Text.
 */
import React from 'react';
import { Text, type TextProps } from 'react-native';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';

type Variante =
  | 'body' | 'muted' | 'small' | 'smallMuted' | 'label' | 'strong'
  | 'title' | 'titleXl' | 'boxTitle' | 'error' | 'link';

export function Txt({ v = 'body', style, ...resto }: TextProps & { v?: Variante }) {
  const { c } = useTheme();

  // cada variante = fonte + tamanho + cor
  const estilos = {
    body: { fontFamily: FONTS.body, fontSize: 14, color: c.ink },
    muted: { fontFamily: FONTS.body, fontSize: 14, color: c.mute },
    small: { fontFamily: FONTS.body, fontSize: 12, color: c.ink },
    smallMuted: { fontFamily: FONTS.body, fontSize: 12, color: c.mute },
    label: { fontFamily: FONTS.bold, fontSize: 12.5, color: c.ink },   // rótulo de campo
    strong: { fontFamily: FONTS.extra, fontSize: 14, color: c.ink },   // nome em destaque
    title: { fontFamily: FONTS.title, fontSize: 22, color: c.ink },
    titleXl: { fontFamily: FONTS.brand, fontSize: 28, color: c.ink },
    boxTitle: { fontFamily: FONTS.title, fontSize: 17, color: c.ink }, // título de cartão
    error: { fontFamily: FONTS.bold, fontSize: 12.5, color: c.red2 },
    link: { fontFamily: FONTS.bold, fontSize: 14, color: c.accent },
  };

  return <Text {...resto} style={[estilos[v], style]} />;
}
