/**
 * Field — campo de texto com rótulo em cima. Aceita tudo que um TextInput aceita
 * (value, onChangeText, placeholder, secureTextEntry, keyboardType...).
 * A borda fica azul quando o campo está selecionado.
 */
import React, { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';
import { Txt } from './Txt';

export function Field({ rotulo, style, ...resto }: TextInputProps & { rotulo?: string }) {
  const { c } = useTheme();
  const [selecionado, setSelecionado] = useState(false);

  return (
    <View style={{ gap: 6 }}>
      {rotulo ? <Txt v="label">{rotulo}</Txt> : null}
      <TextInput
        placeholderTextColor={c.mute}
        {...resto}
        onFocus={(e) => { setSelecionado(true); resto.onFocus?.(e); }}
        onBlur={(e) => { setSelecionado(false); resto.onBlur?.(e); }}
        style={[
          {
            backgroundColor: c.field, color: c.ink, borderColor: selecionado ? c.accent : c.line, borderWidth: 1.5,
            borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontFamily: FONTS.body, fontSize: 15,
          },
          resto.multiline && { minHeight: 84, textAlignVertical: 'top' }, // campo de várias linhas
          style,
        ]}
      />
    </View>
  );
}
