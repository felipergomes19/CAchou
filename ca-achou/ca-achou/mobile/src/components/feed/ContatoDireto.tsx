/** ContatoDireto — cartão da barra lateral do Início: as 5 conversas mais recentes, com atalho para Mensagens. */
import { router } from 'expo-router';
import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAbrirConversa } from '@/hooks/useAbrirConversa';
import { useConversas } from '@/hooks/useConversas';
import { useTheme } from '@/theme/ThemeProvider';
import { Box } from '../Box';
import { Button } from '../Button';
import { ItemConversa } from '../chat/ItemConversa';
import { Txt } from '../Txt';

export function ContatoDireto() {
  const { c } = useTheme();
  const { conversas } = useConversas();
  const abrirConversa = useAbrirConversa();

  return (
    <Box titulo="Contato direto" subtitulo="Suas conversas mais recentes." style={{ gap: 10 }}>
      {conversas === null ? (
        <ActivityIndicator color={c.accent} />
      ) : conversas.length === 0 ? (
        <Txt v="muted">Toque em &quot;É meu!&quot; ou &quot;Eu vi!&quot; em uma publicação para conversar.</Txt>
      ) : (
        <View style={{ gap: 2 }}>
          {conversas.slice(0, 5).map((conversa) => (
            <ItemConversa key={conversa.id} conversa={conversa} compacto aoAbrir={(item) => abrirConversa(item.id)} />
          ))}
        </View>
      )}
      {conversas !== null && conversas.length > 0 && (
        <Button titulo="Ver todas as mensagens" tipo="text" icone="message-circle" onPress={() => router.navigate('/mensagens')} />
      )}
    </Box>
  );
}
