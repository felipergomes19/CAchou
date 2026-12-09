/**
 * Comentarios — a lista de comentários de uma publicação + o campo para comentar.
 *
 * Só existe na tela enquanto o cartão está "aberto"; ao aparecer, busca os comentários no servidor.
 */
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, TextInput, View } from 'react-native';
import { api } from '@/lib/api';
import type { Comentario } from '@/lib/types';
import { useToast } from '@/state/Toast';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from './Button';
import { Txt } from './Txt';

export function Comentarios({ postId, sugestao, aoComentar }: {
  postId: number;
  /** Texto já escrito no campo (usado por "É meu!" / "Eu vi!"). */
  sugestao?: string;
  /** Avisa o cartão que entrou mais um comentário (para atualizar o contador). */
  aoComentar: () => void;
}) {
  const { c } = useTheme();
  const { erro } = useToast();
  const [lista, setLista] = useState<Comentario[] | null>(null); // null = ainda carregando
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);

  // ao abrir, busca a lista no servidor
  useEffect(() => {
    api.comentarios(postId)
      .then(setLista)
      .catch((e) => {
        erro(e);
        setLista([]);
      });
  }, [postId, erro]);

  // se o usuário tocar em "É meu!" com os comentários já abertos, preenche o campo
  useEffect(() => {
    if (sugestao) setTexto(sugestao);
  }, [sugestao]);

  async function enviar() {
    const limpo = texto.trim();
    if (!limpo || enviando) return;
    setEnviando(true);
    try {
      await api.comentar(postId, limpo);
      setTexto('');
      aoComentar();
      setLista(await api.comentarios(postId)); // recarrega para mostrar o novo comentário
    } catch (e) {
      erro(e);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <View style={[estilos.area, { backgroundColor: c.chip, borderTopColor: c.line }]}>
      {lista === null ? (
        <ActivityIndicator color={c.accent} />
      ) : (
        <>
          {lista.map((comentario) => (
            <View key={comentario.id} style={[estilos.comentario, { backgroundColor: c.card, borderColor: c.line }]}>
              <Txt>
                <Txt style={{ fontFamily: FONTS.extra, color: c.accent }}>{comentario.autor.nomeCompleto}: </Txt>
                {comentario.texto}
              </Txt>
            </View>
          ))}
          {lista.length === 0 && <Txt v="smallMuted">Ainda não há comentários.</Txt>}
        </>
      )}

      <View style={estilos.formulario}>
        <TextInput
          value={texto}
          onChangeText={(v) => setTexto(v.slice(0, 200))} // o backend aceita até 200 caracteres
          placeholder="Escreva um comentário..."
          placeholderTextColor={c.mute}
          onSubmitEditing={enviar}
          returnKeyType="send"
          style={[estilos.campo, { backgroundColor: c.field, borderColor: c.line, color: c.ink }]}
        />
        <Button titulo="Enviar" pequeno ocupado={enviando} desabilitado={!texto.trim()} onPress={enviar} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  area: { padding: 14, gap: 8, borderTopWidth: 1 },
  comentario: { borderRadius: 14, borderWidth: 1, paddingVertical: 9, paddingHorizontal: 14 },
  formulario: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 4 },
  campo: { flex: 1, borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9, fontFamily: FONTS.body, fontSize: 14 },
});
