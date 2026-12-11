/**
 * PainelConversa — a conversa inteira: cabeçalho, mensagens e campo de texto.
 *
 * É usada de duas formas: em tela cheia no celular (conversa/[id], com `aoVoltar`) e ao lado da lista de
 * conversas em telas grandes (aba Mensagens, sem `aoVoltar`).
 * As mensagens novas chegam por "polling" (hook useMensagens), sem WebSocket.
 */
import React, { useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useConversa } from '@/hooks/useConversa';
import { useMensagens } from '@/hooks/useMensagens';
import { useToast } from '@/state/Toast';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from '../Button';
import { Icon } from '../Icon';
import { Txt } from '../Txt';
import { Balao } from './Balao';
import { CabecalhoConversa } from './CabecalhoConversa';
import { CampoMensagem } from './CampoMensagem';

export function PainelConversa({ id, sugestao, aoVoltar }: {
  id: number;
  /**
   * Texto que já vem escrito no campo (ainda NÃO enviado): vem de "É meu!" / "Eu vi!".
   * Só vale ao abrir o painel; quem usa o painel troca a `key` quando a sugestão muda.
   */
  sugestao?: string;
  aoVoltar?: () => void;
}) {
  const { c } = useTheme();
  const { erro } = useToast();
  const insets = useSafeAreaInsets();
  const { conversa, erro: erroDaConversa } = useConversa(id);
  const { mensagens, erro: erroDasMensagens, enviar, recarregar } = useMensagens(id);

  const [texto, setTexto] = useState(sugestao ?? '');
  const [enviando, setEnviando] = useState(false);

  // rola para a última mensagem — mas só se a pessoa já estava no fim (não atrapalha quem está lendo o histórico)
  const rolagem = useRef<ScrollViewInstance>(null);
  const noFim = useRef(true);

  async function aoEnviar() {
    const limpo = texto.trim();
    if (!limpo || enviando) return;
    setEnviando(true);
    try {
      await enviar(limpo);
      setTexto('');
      noFim.current = true;
    } catch (e) {
      erro(e); // o texto continua no campo para tentar de novo
    } finally {
      setEnviando(false);
    }
  }

  const falha = erroDaConversa && !conversa ? erroDaConversa : erroDasMensagens;

  return (
    <KeyboardAvoidingView
      style={[estilos.painel, { backgroundColor: c.bg }, !aoVoltar && { borderColor: c.line, borderWidth: 1, borderRadius: 20, overflow: 'hidden' }]}
      behavior={Platform.OS === 'web' ? undefined : 'padding'}>
      <CabecalhoConversa conversa={conversa} aoVoltar={aoVoltar} />

      {conversa?.publicacao.devolvido && (
        <View style={[estilos.aviso, { backgroundColor: c.chip, borderBottomColor: c.line }]}>
          <Icon name="check" size={16} color={c.success} />
          <Txt v="small" style={{ flex: 1 }}>
            <Txt v="small" style={{ fontFamily: FONTS.bold }}>Este item já foi devolvido.</Txt> Vocês ainda podem conversar aqui.
          </Txt>
        </View>
      )}

      <ScrollView
        ref={rolagem}
        style={{ flex: 1 }}
        contentContainerStyle={estilos.mensagens}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={100}
        onScroll={(e) => {
          const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
          noFim.current = contentSize.height - (contentOffset.y + layoutMeasurement.height) < 80;
        }}
        onContentSizeChange={() => {
          if (noFim.current) rolagem.current?.scrollToEnd({ animated: false });
        }}>
        {mensagens === null ? (
          falha ? (
            <View style={estilos.centro}>
              <Txt v="muted" style={{ textAlign: 'center' }}>{falha}</Txt>
              <Button titulo="Tentar de novo" tipo="ghost" pequeno onPress={recarregar} />
            </View>
          ) : (
            <ActivityIndicator style={{ marginTop: 32 }} color={c.accent} size="large" />
          )
        ) : mensagens.length === 0 ? (
          <View style={estilos.centro}>
            <Icon name="message-circle" size={36} color={c.mute} />
            <Txt v="boxTitle">Nenhuma mensagem ainda.</Txt>
            <Txt v="muted" style={{ textAlign: 'center' }}>Diga oi e combine como devolver o item.</Txt>
          </View>
        ) : (
          mensagens.map((mensagem) => <Balao key={mensagem.id} mensagem={mensagem} />)
        )}
      </ScrollView>

      <CampoMensagem
        texto={texto} setTexto={setTexto} enviando={enviando} aoEnviar={aoEnviar}
        focoInicial={!!sugestao} margemInferior={aoVoltar ? insets.bottom : 0}
      />
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  painel: { flex: 1 },
  aviso: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 9, borderBottomWidth: 1 },
  mensagens: { flexGrow: 1, padding: 14, gap: 8 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24 },
});
