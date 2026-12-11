/** Balao — uma mensagem do chat. As minhas ficam à direita em azul-marinho; as do outro, à esquerda em cartão com borda. */
import React from 'react';
import { Platform, StyleSheet, View, type TextStyle } from 'react-native';
import { useLayout } from '@/hooks/useLayout';
import { horaMensagem } from '@/lib/fmt';
import type { ChatMensagem } from '@/lib/types';
import { useTheme } from '@/theme/ThemeProvider';
import { Txt } from '../Txt';

// na web, palavras muito compridas (sem espaço) quebram em vez de vazar do balão
const quebraPalavras = (Platform.OS === 'web' ? { wordBreak: 'break-word' } : {}) as TextStyle;

export function Balao({ mensagem }: { mensagem: ChatMensagem }) {
  const { c } = useTheme();
  const { grande } = useLayout();
  const minha = mensagem.minha;

  return (
    <View style={[estilos.linha, { justifyContent: minha ? 'flex-end' : 'flex-start' }]}>
      <View
        style={[
          estilos.balao,
          { maxWidth: grande ? '72%' : '84%' },
          minha
            ? { backgroundColor: c.navy, borderColor: c.dark ? c.sh : c.navy, borderBottomRightRadius: 5 }
            : { backgroundColor: c.card, borderColor: c.line, borderBottomLeftRadius: 5 },
        ]}>
        <Txt style={[{ color: minha ? '#fff' : c.ink, lineHeight: 20 }, quebraPalavras]}>{mensagem.texto}</Txt>
        <Txt style={{ fontSize: 10.5, alignSelf: 'flex-end', color: minha ? 'rgba(255,255,255,0.7)' : c.mute }}>
          {horaMensagem(mensagem.criadoEm)}
        </Txt>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row' },
  balao: { borderRadius: 18, borderWidth: 1, paddingTop: 9, paddingBottom: 6, paddingHorizontal: 14, gap: 2 },
});
