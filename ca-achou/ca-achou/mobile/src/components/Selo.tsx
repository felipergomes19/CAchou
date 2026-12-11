/** Selo — a bolinha vermelha com o número de mensagens não lidas (sino, aba Mensagens, listas). */
import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';
import { Txt } from './Txt';

export function Selo({ valor, style }: { valor: number; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  if (valor <= 0) return null;

  return (
    <View
      accessibilityLabel={`${valor} não lidas`}
      style={[{ minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, backgroundColor: c.red, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Txt style={{ color: '#fff', fontFamily: FONTS.extra, fontSize: 11, lineHeight: 14 }}>{valor > 99 ? '99+' : valor}</Txt>
    </View>
  );
}
