/**
 * Box e Tag — duas peças visuais pequenas.
 *
 *  - Box → cartão com título (usado em Perfil e Ajustes).
 *  - Tag → etiqueta arredondada: PERDEU (vermelha), ACHOU (azul) ou DEVOLVIDO (verde).
 */
import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';
import { Txt } from './Txt';

export function Box({ titulo, subtitulo, children, style }: {
  titulo?: string;
  subtitulo?: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useTheme();
  return (
    <View style={[{ backgroundColor: c.card, borderColor: c.line, borderWidth: 1, borderRadius: 20, padding: 18, gap: 14 }, style]}>
      {titulo ? (
        <View style={{ gap: 2 }}>
          <Txt v="boxTitle">{titulo}</Txt>
          {subtitulo ? <Txt v="smallMuted">{subtitulo}</Txt> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}

export function Tag({ texto, tipo }: { texto: string; tipo: 'perdi' | 'achei' | 'devolvido' }) {
  const { c } = useTheme();
  const corDeFundo = tipo === 'perdi' ? c.red : tipo === 'devolvido' ? c.success : c.navy;

  return (
    <View
      style={{
        backgroundColor: corDeFundo, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 13,
        borderWidth: tipo === 'achei' ? 1 : 0, borderColor: c.sh,
      }}>
      <Txt style={{ color: '#fff', fontFamily: FONTS.brand, fontSize: 11.5 }}>{texto}</Txt>
    </View>
  );
}
