/**
 * CampoMensagem — a barra de baixo do chat: caixa de texto (até 500 caracteres) e botão de enviar.
 * Na web, Enter envia e Shift+Enter quebra a linha. Perto do limite aparece o contador "480/500".
 */
import React, { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, TextInput, View, type TextInputKeyPressEvent } from 'react-native';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon } from '../Icon';
import { Txt } from '../Txt';

export const LIMITE_MENSAGEM = 500;
const MOSTRAR_CONTADOR_A_PARTIR_DE = 400;

export function CampoMensagem({ texto, setTexto, enviando, aoEnviar, focoInicial, margemInferior = 0 }: {
  texto: string;
  setTexto: (valor: string) => void;
  enviando: boolean;
  aoEnviar: () => void;
  /** Abre o teclado ao entrar (usado quando o campo já vem com uma sugestão). */
  focoInicial?: boolean;
  /** Espaço extra embaixo (área segura do celular). */
  margemInferior?: number;
}) {
  const { c } = useTheme();
  const [selecionado, setSelecionado] = useState(false);
  const [altura, setAltura] = useState(44);
  const podeEnviar = texto.trim().length > 0 && !enviando;

  function aoTeclar(e: TextInputKeyPressEvent) {
    if (Platform.OS !== 'web') return;
    const tecla = e.nativeEvent as typeof e.nativeEvent & { shiftKey?: boolean }; // `shiftKey` só existe na web
    if (tecla.key === 'Enter' && !tecla.shiftKey) {
      e.preventDefault(); // não quebra a linha: envia
      if (podeEnviar) aoEnviar();
    }
  }

  return (
    <View style={[estilos.barra, { backgroundColor: c.card, borderTopColor: c.line, paddingBottom: 10 + margemInferior }]}>
      {texto.length >= MOSTRAR_CONTADOR_A_PARTIR_DE && (
        <Txt v="smallMuted" style={{ alignSelf: 'flex-end', paddingRight: 56, color: texto.length >= LIMITE_MENSAGEM ? c.red2 : c.mute }}>
          {texto.length}/{LIMITE_MENSAGEM}
        </Txt>
      )}
      <View style={estilos.linha}>
        <TextInput
          value={texto}
          onChangeText={(v) => setTexto(v.slice(0, LIMITE_MENSAGEM))}
          maxLength={LIMITE_MENSAGEM}
          multiline
          autoFocus={focoInicial}
          placeholder="Escreva uma mensagem..."
          placeholderTextColor={c.mute}
          onKeyPress={aoTeclar}
          onFocus={() => setSelecionado(true)}
          onBlur={() => setSelecionado(false)}
          onContentSizeChange={(e) => setAltura(Math.min(120, Math.max(44, Math.ceil(e.nativeEvent.contentSize.height) + 22)))}
          accessibilityLabel="Mensagem"
          style={[estilos.campo, { height: altura, backgroundColor: c.field, borderColor: selecionado ? c.accent : c.line, color: c.ink }]}
        />
        <Pressable
          onPress={podeEnviar ? aoEnviar : undefined}
          accessibilityRole="button"
          accessibilityLabel="Enviar mensagem"
          accessibilityState={{ disabled: !podeEnviar }}
          style={[estilos.enviar, { backgroundColor: c.red, opacity: podeEnviar || enviando ? 1 : 0.45 }]}>
          {enviando ? <ActivityIndicator size="small" color="#fff" /> : <Icon name="send" size={19} color="#fff" />}
        </Pressable>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: { gap: 4, paddingHorizontal: 12, paddingTop: 10, borderTopWidth: 1 },
  linha: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  campo: {
    flex: 1, borderWidth: 1.5, borderRadius: 22, paddingHorizontal: 16, paddingTop: 11, paddingBottom: 11,
    fontFamily: FONTS.body, fontSize: 15, textAlignVertical: 'center',
  },
  enviar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
