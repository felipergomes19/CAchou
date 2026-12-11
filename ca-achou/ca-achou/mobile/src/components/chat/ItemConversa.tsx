/**
 * ItemConversa — uma linha da lista de conversas: foto e nome da outra pessoa, o item sobre o qual falam,
 * prévia da última mensagem e o selo de não lidas. `compacto` é a versão menor (cartão "Contato direto").
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ago } from '@/lib/fmt';
import type { Conversa } from '@/lib/types';
import { useTheme } from '@/theme/ThemeProvider';
import { FONTS } from '@/theme/colors';
import { Avatar } from '../Avatar';
import { Selo } from '../Selo';
import { Txt } from '../Txt';

export function ItemConversa({ conversa, ativa, compacto, aoAbrir }: {
  conversa: Conversa;
  ativa?: boolean;
  compacto?: boolean;
  aoAbrir: (conversa: Conversa) => void;
}) {
  const { c } = useTheme();
  const { outro, publicacao } = conversa;
  const temNovas = conversa.naoLidas > 0;
  const previa = conversa.ultimaMensagem === null
    ? 'Nenhuma mensagem ainda'
    : `${conversa.ultimaMinha ? 'Você: ' : ''}${conversa.ultimaMensagem}`;

  return (
    <Pressable
      onPress={() => aoAbrir(conversa)}
      accessibilityRole="button"
      accessibilityLabel={`Conversa com ${outro.nomeCompleto}${temNovas ? `, ${conversa.naoLidas} não lidas` : ''}`}
      style={({ pressed }) => [estilos.item, compacto && estilos.compacto, (ativa || pressed) && { backgroundColor: c.chip }]}>
      <Avatar nome={outro.nomeCompleto} fotoUrl={outro.fotoUrl} tamanho={compacto ? 38 : 48} />
      <View style={estilos.texto}>
        <View style={estilos.linha}>
          <Txt v="strong" numberOfLines={1} style={{ flex: 1 }}>{outro.nomeCompleto}</Txt>
          {!compacto && <Txt v="smallMuted">{ago(conversa.atualizadoEm)}</Txt>}
        </View>
        {!compacto && (
          <Txt v="smallMuted" numberOfLines={1}>
            <Txt style={{ fontFamily: FONTS.extra, fontSize: 11, color: publicacao.tipo === 'PERDI' ? c.red : c.accent }}>
              {publicacao.tipo === 'PERDI' ? 'PERDI' : 'ACHEI'}
            </Txt>
            {`  ${publicacao.titulo}`}
          </Txt>
        )}
        <View style={estilos.linha}>
          <Txt
            numberOfLines={1}
            style={{ flex: 1, fontFamily: temNovas ? FONTS.bold : FONTS.body, fontSize: 13, color: temNovas ? c.ink : c.mute }}>
            {previa}
          </Txt>
          <Selo valor={conversa.naoLidas} />
        </View>
      </View>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 14 },
  compacto: { paddingVertical: 8, paddingHorizontal: 8, gap: 10 },
  texto: { flex: 1, gap: 2, minWidth: 0 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
