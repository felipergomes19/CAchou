/**
 * Colunas — divide uma tela em duas colunas lado a lado nos tamanhos médio e largo (navegador / tablet).
 * No celular não faz nada de especial: `esquerda` e depois `direita`, uma abaixo da outra (como sempre foi).
 */
import React from 'react';
import { View } from 'react-native';
import { useLayout } from '@/hooks/useLayout';

export function Colunas({ esquerda, direita }: { esquerda: React.ReactNode; direita: React.ReactNode }) {
  const { grande } = useLayout();
  if (!grande) return <>{esquerda}{direita}</>;

  return (
    <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-start' }}>
      <View style={{ flex: 1, minWidth: 0, gap: 16 }}>{esquerda}</View>
      <View style={{ flex: 1, minWidth: 0, gap: 16 }}>{direita}</View>
    </View>
  );
}
