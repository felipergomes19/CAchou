/**
 * Chips — as "bolinhas" clicáveis usadas em filtros e escolhas.
 *
 *  - Chip           → uma opção (ativa = colorida).
 *  - ChipsRolagem   → uma fileira de chips que rola para o lado.
 *  - Segmentado     → um grupo de chips onde só um fica ativo (ex.: Todos / Perdidos / Achados).
 */
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';
import { Txt } from './Txt';

export function Chip({ rotulo, ativo, onPress, cor = 'navy', pequeno }: {
  rotulo: string;
  ativo: boolean;
  onPress: () => void;
  cor?: 'navy' | 'red';
  pequeno?: boolean;
}) {
  const { c } = useTheme();
  const corDeFundo = cor === 'red' ? c.red : c.navy;

  const aparencia = ativo
    ? { backgroundColor: corDeFundo, borderColor: c.dark && cor === 'navy' ? c.sh : corDeFundo }
    : { backgroundColor: pequeno ? 'transparent' : c.card, borderColor: c.line };

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: ativo }}
      style={[estilos.chip, pequeno && estilos.pequeno, aparencia]}>
      <Txt style={{ fontFamily: FONTS.bold, fontSize: pequeno ? 11.5 : 12.5, color: ativo ? '#fff' : c.ink }}>{rotulo}</Txt>
    </Pressable>
  );
}

/** Fileira horizontal com rolagem (categorias, subtipos). */
export function ChipsRolagem({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ gap: 8, paddingRight: 8 }}>
      {children}
    </ScrollView>
  );
}

/** Escolha única: `indice` é a posição da opção ativa em `opcoes`. */
export function Segmentado({ opcoes, indice, onChange, cor = 'navy' }: {
  opcoes: string[];
  indice: number;
  onChange: (indice: number) => void;
  cor?: 'navy' | 'red';
}) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {opcoes.map((opcao, i) => (
        <Chip key={opcao} rotulo={opcao} ativo={i === indice} onPress={() => onChange(i)} cor={cor} />
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  chip: { borderWidth: 2, borderRadius: 999, paddingVertical: 7, paddingHorizontal: 16 },
  pequeno: { paddingVertical: 4, paddingHorizontal: 12 },
});
