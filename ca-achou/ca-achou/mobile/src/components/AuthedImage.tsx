/**
 * AuthedImage — mostra uma foto que está no servidor.
 *
 * As fotos (/api/arquivos/...) só são entregues a quem está logado, então a imagem
 * precisa enviar o token junto (cabeçalho Authorization). Por isso não usamos <Image> comum.
 */
import { Image, type ImageStyle } from 'expo-image';
import React from 'react';
import type { StyleProp } from 'react-native';
import { authHeaders, urlAbsoluta } from '@/lib/api';

export function AuthedImage({ caminho, style, contentFit = 'cover' }: {
  caminho: string;
  style?: StyleProp<ImageStyle>;
  contentFit?: 'cover' | 'contain';
}) {
  return (
    <Image
      source={{ uri: urlAbsoluta(caminho), headers: authHeaders() }}
      style={style}
      contentFit={contentFit}
      cachePolicy="disk" // guarda no celular para não baixar de novo
      transition={150}
    />
  );
}
