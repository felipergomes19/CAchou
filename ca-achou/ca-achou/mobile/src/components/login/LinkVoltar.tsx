import React from 'react';
import { Pressable } from 'react-native';
import { Txt } from '../Txt';

/** Link "← Voltar para o login". */
export function LinkVoltar({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress}>
      <Txt v="link">← Voltar para o login</Txt>
    </Pressable>
  );
}
