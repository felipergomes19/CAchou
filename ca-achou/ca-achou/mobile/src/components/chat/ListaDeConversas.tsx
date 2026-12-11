/** ListaDeConversas — as conversas da aba Mensagens (com "carregando", erro e o aviso de lista vazia). */
import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import type { Conversa } from '@/lib/types';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from '../Button';
import { Icon } from '../Icon';
import { Txt } from '../Txt';
import { ItemConversa } from './ItemConversa';

export function ListaDeConversas({ conversas, falhou, ativaId, aoAbrir, aoTentarDeNovo }: {
  conversas: Conversa[] | null;      // null = carregando
  falhou: boolean;
  ativaId?: number | null;           // conversa aberta ao lado (telas grandes)
  aoAbrir: (conversa: Conversa) => void;
  aoTentarDeNovo: () => void;
}) {
  const { c } = useTheme();

  if (conversas === null) {
    if (falhou) {
      return (
        <View style={estilos.vazio}>
          <Txt v="muted" style={{ textAlign: 'center' }}>Não foi possível carregar suas conversas.</Txt>
          <Button titulo="Tentar de novo" tipo="ghost" pequeno onPress={aoTentarDeNovo} />
        </View>
      );
    }
    return <ActivityIndicator style={{ marginTop: 32 }} color={c.accent} size="large" />;
  }

  if (conversas.length === 0) {
    return (
      <View style={estilos.vazio}>
        <Icon name="message-circle" size={40} color={c.mute} />
        <Txt v="boxTitle">Nenhuma conversa ainda.</Txt>
        <Txt v="muted" style={{ textAlign: 'center' }}>Toque em &quot;É meu!&quot; ou &quot;Eu vi!&quot; em uma publicação para conversar.</Txt>
      </View>
    );
  }

  return (
    <View style={{ gap: 2 }}>
      {conversas.map((conversa) => (
        <ItemConversa key={conversa.id} conversa={conversa} ativa={conversa.id === ativaId} aoAbrir={aoAbrir} />
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  vazio: { alignItems: 'center', gap: 8, padding: 28 },
});
