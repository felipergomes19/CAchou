/**
 * CabecalhoConversa — o topo da conversa: seta de voltar (celular), foto e nome da outra pessoa
 * e, logo abaixo, a miniatura e o título do item sobre o qual estão falando, com a etiqueta PERDI/ACHEI.
 */
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Conversa } from '@/lib/types';
import { useTheme } from '@/theme/ThemeProvider';
import { AuthedImage } from '../AuthedImage';
import { Avatar } from '../Avatar';
import { Tag } from '../Box';
import { Icon } from '../Icon';
import { Txt } from '../Txt';

export function CabecalhoConversa({ conversa, aoVoltar }: {
  conversa: Conversa | null;       // null = ainda carregando
  /** Só no celular (tela cheia): mostra a seta de voltar e respeita a barra de status. */
  aoVoltar?: () => void;
}) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const topo = aoVoltar ? insets.top + 8 : 12;

  return (
    <View style={[estilos.cabecalho, { backgroundColor: c.navy, paddingTop: topo }]}>
      <View style={estilos.linha}>
        {aoVoltar && (
          <Pressable onPress={aoVoltar} hitSlop={10} accessibilityRole="button" accessibilityLabel="Voltar" style={estilos.voltar}>
            <Icon name="arrow-left" size={22} color="#fff" />
          </Pressable>
        )}
        {conversa ? (
          <>
            <Avatar nome={conversa.outro.nomeCompleto} fotoUrl={conversa.outro.fotoUrl} tamanho={40} />
            <View style={{ flex: 1 }}>
              <Txt v="strong" numberOfLines={1} style={{ color: '#fff', fontSize: 16 }}>{conversa.outro.nomeCompleto}</Txt>
              <Txt numberOfLines={1} style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>{conversa.outro.turma}</Txt>
            </View>
          </>
        ) : (
          <ActivityIndicator color="#fff" style={{ marginVertical: 8 }} />
        )}
      </View>

      {conversa && (
        <View style={estilos.item}>
          <View style={estilos.miniatura}>
            {conversa.publicacao.fotoUrl ? (
              <AuthedImage caminho={conversa.publicacao.fotoUrl} style={{ width: 40, height: 40 }} />
            ) : (
              <Icon name="image" size={18} color="rgba(255,255,255,0.7)" />
            )}
          </View>
          <Txt v="strong" numberOfLines={2} style={{ flex: 1, color: '#fff', fontSize: 13.5 }}>{conversa.publicacao.titulo}</Txt>
          <Tag texto={conversa.publicacao.tipo} tipo={conversa.publicacao.tipo === 'PERDI' ? 'perdi' : 'achei'} />
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  cabecalho: { paddingHorizontal: 12, paddingBottom: 12, gap: 10 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  voltar: { width: 34, height: 40, alignItems: 'center', justifyContent: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, padding: 8, backgroundColor: 'rgba(255,255,255,0.1)' },
  miniatura: { width: 40, height: 40, borderRadius: 10, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)' },
});
