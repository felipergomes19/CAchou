/**
 * UltimosPerdidos — cartão "Perdidos" da barra lateral do Início: os 5 itens perdidos mais recentes que
 * ainda estão em aberto, com o botão "Eu vi!". O sino mostra quantas mensagens não lidas você tem.
 */
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useIniciarConversa } from '@/hooks/useIniciarConversa';
import { useNaoLidas } from '@/hooks/useNaoLidas';
import { api } from '@/lib/api';
import { aoMudarFeed } from '@/lib/events';
import { ago } from '@/lib/fmt';
import type { Publicacao } from '@/lib/types';
import { useTheme } from '@/theme/ThemeProvider';
import { AuthedImage } from '../AuthedImage';
import { Box } from '../Box';
import { Button } from '../Button';
import { Icon } from '../Icon';
import { Selo } from '../Selo';
import { Txt } from '../Txt';

export function UltimosPerdidos({ aoVerTodos }: { aoVerTodos: () => void }) {
  const { c } = useTheme();
  const naoLidas = useNaoLidas();
  const { iniciar, iniciandoId } = useIniciarConversa();
  const [itens, setItens] = useState<Publicacao[] | null>(null); // null = carregando

  const carregar = useCallback(() => {
    api.listar({ tipo: 'PERDI', somenteAbertos: true }, 0, 5)
      .then((pagina) => setItens(pagina.itens))
      .catch(() => setItens((atual) => atual ?? []));
  }, []);

  useFocusEffect(carregar);                        // ao voltar para o Início
  useEffect(() => aoMudarFeed(carregar), [carregar]); // publicou, devolveu ou excluiu algo

  return (
    <Box style={{ gap: 10 }}>
      <View style={estilos.titulo}>
        <View style={{ flex: 1 }}>
          <Txt v="boxTitle">Perdidos</Txt>
          <Txt v="smallMuted">Itens que alguém ainda procura.</Txt>
        </View>
        <Pressable
          onPress={() => router.navigate('/mensagens')} accessibilityRole="button" hitSlop={8}
          accessibilityLabel={naoLidas > 0 ? `Mensagens, ${naoLidas} não lidas` : 'Mensagens'} style={estilos.sino}>
          <Icon name="bell" size={22} color={c.accent} />
          <Selo valor={naoLidas} style={estilos.selo} />
        </Pressable>
      </View>

      {itens === null ? (
        <ActivityIndicator color={c.accent} />
      ) : itens.length === 0 ? (
        <Txt v="muted">Nenhum item perdido em aberto.</Txt>
      ) : (
        itens.map((item) => (
          <View key={item.id} style={[estilos.linha, { borderTopColor: c.line }]}>
            <View style={[estilos.miniatura, { backgroundColor: c.chip }]}>
              {item.fotoUrl ? <AuthedImage caminho={item.fotoUrl} style={{ width: 48, height: 48 }} /> : <Icon name="image" size={18} color={c.mute} />}
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
              <Txt v="strong" numberOfLines={1}>{item.titulo}</Txt>
              <Txt v="smallMuted" numberOfLines={1}>{item.local} · {ago(item.criadoEm)}</Txt>
            </View>
            {!item.minha && (
              <Button
                tipo="danger" pequeno titulo="Eu vi!" style={{ borderWidth: 0 }}
                ocupado={iniciandoId === item.id} onPress={() => iniciar(item)}
              />
            )}
          </View>
        ))
      )}

      <Button titulo="Ver todos os perdidos" tipo="text" onPress={aoVerTodos} />
    </Box>
  );
}

const estilos = StyleSheet.create({
  titulo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sino: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  selo: { position: 'absolute', top: -2, right: -4 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, paddingTop: 10 },
  miniatura: { width: 48, height: 48, borderRadius: 12, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
});
