/** Avatar — foto redonda da pessoa; sem foto, mostra a inicial do nome. */
import React from 'react';
import { View } from 'react-native';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';
import { AuthedImage } from './AuthedImage';
import { Txt } from './Txt';

export function Avatar({ nome, fotoUrl, tamanho = 42 }: { nome?: string; fotoUrl?: string | null; tamanho?: number }) {
  const { c } = useTheme();
  const inicial = nome?.trim() ? nome.trim()[0].toUpperCase() : '?';

  return (
    <View
      style={{
        width: tamanho, height: tamanho, borderRadius: tamanho / 2,
        backgroundColor: c.dark ? '#3a5189' : '#4a6499',
        alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
      }}>
      {fotoUrl ? (
        <AuthedImage caminho={fotoUrl} style={{ width: tamanho, height: tamanho }} />
      ) : (
        <Txt style={{ color: '#fff', fontFamily: FONTS.brand, fontSize: Math.round(tamanho * 0.42) }}>{inicial}</Txt>
      )}
    </View>
  );
}
