/**
 * CaixaHistorico — "Meu histórico": as publicações do próprio usuário.
 * Duas abas (itens que perdi / itens que achei); dá para "Concluir" (marcar devolvido) ou "Excluir".
 */
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { api } from '@/lib/api';
import { atualizarFeed } from '@/lib/events';
import { ago } from '@/lib/fmt';
import type { Publicacao } from '@/lib/types';
import { useToast } from '@/state/Toast';
import { useTheme } from '@/theme/ThemeProvider';
import { Box, Tag } from '../Box';
import { Button } from '../Button';
import { Segmentado } from '../Chips';
import { Txt } from '../Txt';

export function CaixaHistorico() {
  const { c } = useTheme();
  const { erro } = useToast();
  const [aba, setAba] = useState(0);                              // 0 = perdidos, 1 = achados
  const [itens, setItens] = useState<Publicacao[] | null>(null);  // null = carregando

  const carregar = useCallback(async (abaDesejada: number) => {
    try {
      const pagina = await api.listar({ tipo: abaDesejada === 0 ? 'PERDI' : 'ACHEI', minhas: true }, 0, 50);
      setItens(pagina.itens);
    } catch (e) {
      erro(e);
      setItens([]);
    }
  }, [erro]);

  // recarrega ao abrir a aba Ajustes e ao trocar de aba do histórico
  useFocusEffect(
    useCallback(() => {
      carregar(aba);
    }, [carregar, aba]),
  );

  async function concluir(item: Publicacao) {
    try {
      await api.marcarDevolvido(item.id);
      carregar(aba);
      atualizarFeed();
    } catch (e) {
      erro(e);
    }
  }

  function confirmarExclusao(item: Publicacao) {
    Alert.alert('Excluir publicação', `Excluir "${item.titulo}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.excluir(item.id);
            carregar(aba);
            atualizarFeed();
          } catch (e) {
            erro(e);
          }
        },
      },
    ]);
  }

  return (
    <Box titulo="Meu histórico" subtitulo="Gerencie seus itens publicados no sistema.">
      <Segmentado
        opcoes={['Meus itens perdidos', 'Itens que encontrei']}
        indice={aba}
        onChange={(i) => {
          setAba(i);
          setItens(null); // mostra "carregando" até chegar a lista da outra aba
        }}
      />

      {itens && itens.length === 0 && <Txt v="muted">Nenhum registro encontrado nesta categoria.</Txt>}

      {itens?.map((item) => (
        <View key={item.id} style={[estilos.linha, { borderTopColor: c.line }]}>
          <View style={estilos.titulo}>
            <View style={{ flex: 1 }}>
              <Txt v="strong" numberOfLines={1}>{item.titulo}</Txt>
              <Txt v="smallMuted" numberOfLines={1}>{item.local} · {item.categoriaRotulo} · {ago(item.criadoEm)}</Txt>
            </View>
            <Tag
              texto={item.devolvido ? 'DEVOLVIDO' : 'EM ABERTO'}
              tipo={item.devolvido ? 'devolvido' : item.tipo === 'PERDI' ? 'perdi' : 'achei'}
            />
          </View>
          <View style={estilos.botoes}>
            {!item.devolvido && <Button titulo="Concluir" tipo="ghost" pequeno onPress={() => concluir(item)} />}
            <Button titulo="Excluir" tipo="danger" pequeno onPress={() => confirmarExclusao(item)} />
          </View>
        </View>
      ))}
    </Box>
  );
}

const estilos = StyleSheet.create({
  linha: { borderTopWidth: 1, paddingTop: 12, gap: 8 },
  titulo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  botoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
