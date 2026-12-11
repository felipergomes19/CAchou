/**
 * MENSAGENS — as conversas entre quem perdeu e quem achou um item.
 *
 *   celular → só a lista; ao tocar numa conversa abre a tela cheia (conversa/[id]);
 *   médio/largo → lista à esquerda e a conversa aberta à direita (o `id` vai no endereço: /mensagens?id=5).
 */
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Icon } from '@/components/Icon';
import { PainelConversa } from '@/components/chat/PainelConversa';
import { ListaDeConversas } from '@/components/chat/ListaDeConversas';
import { Box } from '@/components/Box';
import { Txt } from '@/components/Txt';
import { useConversas } from '@/hooks/useConversas';
import { useLayout } from '@/hooks/useLayout';
import type { Conversa } from '@/lib/types';
import { useTheme } from '@/theme/ThemeProvider';

export default function Mensagens() {
  const { c } = useTheme();
  const { grande, largo } = useLayout();
  const { id, sugestao } = useLocalSearchParams<{ id?: string; sugestao?: string }>();
  const { conversas, falhou, recarregar } = useConversas();
  const aberta = id ? Number(id) : null;

  // janela estreita com uma conversa escolhida: abre em tela cheia
  if (!grande && aberta) {
    return <Redirect href={{ pathname: '/conversa/[id]', params: sugestao ? { id: String(aberta), sugestao } : { id: String(aberta) } }} />;
  }

  function abrir(conversa: Conversa) {
    if (grande) router.setParams({ id: String(conversa.id), sugestao: undefined });
    else router.push({ pathname: '/conversa/[id]', params: { id: String(conversa.id) } });
  }

  const lista = (
    <ListaDeConversas conversas={conversas} falhou={falhou} ativaId={aberta} aoAbrir={abrir} aoTentarDeNovo={recarregar} />
  );

  if (!grande) {
    return (
      <FlatList
        data={[0]} keyExtractor={() => 'lista'} renderItem={() => <Box titulo="Mensagens" subtitulo="Conversas sobre itens perdidos e achados.">{lista}</Box>}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      />
    );
  }

  return (
    <View style={estilos.duasColunas}>
      <View style={{ width: largo ? 360 : 300 }}>
        <FlatList
          data={[0]} keyExtractor={() => 'lista'} renderItem={() => <Box titulo="Mensagens" subtitulo="Conversas sobre itens perdidos e achados.">{lista}</Box>}
        />
      </View>
      <View style={{ flex: 1 }}>
        {aberta ? (
          <PainelConversa key={`${aberta}-${sugestao ?? ''}`} id={aberta} sugestao={sugestao} />
        ) : (
          <View style={[estilos.semConversa, { borderColor: c.line, backgroundColor: c.card }]}>
            <Icon name="message-circle" size={44} color={c.mute} />
            <Txt v="boxTitle">Escolha uma conversa</Txt>
            <Txt v="muted" style={{ textAlign: 'center' }}>Ou toque em &quot;É meu!&quot; / &quot;Eu vi!&quot; em uma publicação para começar uma nova.</Txt>
          </View>
        )}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  duasColunas: { flex: 1, flexDirection: 'row', gap: 16, padding: 16 },
  semConversa: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 32, borderWidth: 2, borderStyle: 'dashed', borderRadius: 20 },
});
