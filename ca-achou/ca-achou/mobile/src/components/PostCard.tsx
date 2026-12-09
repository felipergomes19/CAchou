/**
 * PostCard — o cartão de UMA publicação no feed.
 *
 * Mostra: autor, etiqueta (PERDEU/ACHOU/DEVOLVIDO), foto, título, descrição, local e categoria.
 * Ações:
 *   - Comentários → abre/fecha a lista (componente Comentarios);
 *   - "É meu!" / "Eu vi!" → abre os comentários com uma mensagem pronta;
 *   - Devolvido e Excluir → só aparecem para o dono da publicação.
 */
import React, { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { api } from '@/lib/api';
import { ago } from '@/lib/fmt';
import type { Publicacao } from '@/lib/types';
import { useToast } from '@/state/Toast';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';
import { AuthedImage } from './AuthedImage';
import { Avatar } from './Avatar';
import { Tag } from './Box';
import { Button } from './Button';
import { Comentarios } from './Comentarios';
import { Icon, type IconName } from './Icon';
import { Txt } from './Txt';

/** Pílula cinza com ícone (usada para o local e a categoria). */
function Info({ icone, texto }: { icone: IconName; texto: string }) {
  const { c } = useTheme();
  return (
    <View style={[estilos.info, { backgroundColor: c.chip }]}>
      <Icon name={icone} size={13} color={c.mute} />
      <Txt v="smallMuted" style={{ fontFamily: FONTS.bold }} numberOfLines={1}>{texto}</Txt>
    </View>
  );
}

export function PostCard({ post, aoMudar }: {
  post: Publicacao;
  /** Chamado depois de devolver/excluir, para o feed recarregar. */
  aoMudar: () => void;
}) {
  const { c } = useTheme();
  const { toast, erro } = useToast();
  const [totalComentarios, setTotalComentarios] = useState(post.comentarios);
  const [comentariosAbertos, setComentariosAbertos] = useState(false);
  const [sugestao, setSugestao] = useState('');

  const achei = post.tipo === 'ACHEI';

  // etiqueta do canto: devolvido > achou > perdeu
  const etiqueta = post.devolvido
    ? { texto: 'DEVOLVIDO', tipo: 'devolvido' as const }
    : achei
      ? { texto: 'ACHOU', tipo: 'achei' as const }
      : { texto: 'PERDEU', tipo: 'perdi' as const };

  const categoria = post.subcategoria ? `${post.categoriaRotulo} · ${post.subcategoria}` : post.categoriaRotulo;

  /** "É meu!" (item achado) ou "Eu vi!" (item perdido): abre os comentários com uma mensagem pronta. */
  function responder() {
    setSugestao(
      achei
        ? 'Olá! Acredito que esse item é meu. Como posso retirar com você?'
        : 'Olá! Vi um item muito parecido, posso te ajudar!',
    );
    setComentariosAbertos(true);
  }

  async function marcarDevolvido() {
    try {
      await api.marcarDevolvido(post.id);
      toast('Item marcado como devolvido.');
      aoMudar();
    } catch (e) {
      erro(e);
    }
  }

  function confirmarExclusao() {
    Alert.alert('Excluir publicação', `Excluir "${post.titulo}"? Essa ação não pode ser desfeita.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.excluir(post.id);
            toast('Publicação excluída.');
            aoMudar();
          } catch (e) {
            erro(e);
          }
        },
      },
    ]);
  }

  return (
    <View style={[estilos.cartao, { backgroundColor: c.card, borderColor: c.line }]}>
      {/* autor + etiqueta */}
      <View style={estilos.topo}>
        <Avatar nome={post.autor.nomeCompleto} fotoUrl={post.autor.fotoUrl} tamanho={42} />
        <View style={{ flex: 1 }}>
          <Txt v="strong" numberOfLines={1}>{post.autor.nomeCompleto}</Txt>
          <Txt v="smallMuted" numberOfLines={1}>{post.autor.turma} · {ago(post.criadoEm)}</Txt>
        </View>
        <Tag texto={etiqueta.texto} tipo={etiqueta.tipo} />
      </View>

      {/* foto (ou aviso de que não tem) */}
      {post.fotoUrl ? (
        <View style={{ backgroundColor: c.chip }}>
          <AuthedImage caminho={post.fotoUrl} contentFit="cover" style={{ width: '100%', aspectRatio: 4 / 3 }} />
        </View>
      ) : (
        <View style={[estilos.semFoto, { backgroundColor: c.chip }]}>
          <Icon name="image" size={26} color={c.mute} />
          <Txt v="smallMuted">Sem foto cadastrada</Txt>
        </View>
      )}

      {/* texto */}
      <View style={estilos.corpo}>
        <Txt v="boxTitle" style={{ fontSize: 18 }}>{post.titulo}</Txt>
        {post.descricao?.trim() ? <Txt v="muted">{post.descricao}</Txt> : null}
        <View style={estilos.infos}>
          <Info icone="map-pin" texto={post.local} />
          <Info icone="tag" texto={categoria} />
        </View>
      </View>

      {/* botões */}
      <View style={[estilos.acoes, { borderTopColor: c.line }]}>
        <Button
          tipo="text" icone="message-square" titulo={`Comentários (${totalComentarios})`}
          onPress={() => setComentariosAbertos((aberto) => !aberto)}
        />
        {post.minha && !post.devolvido && <Button tipo="text" icone="check" titulo="Devolvido" onPress={marcarDevolvido} />}
        {post.minha && <Button tipo="danger" pequeno icone="trash-2" titulo="Excluir" onPress={confirmarExclusao} style={{ borderWidth: 0 }} />}
        <View style={{ flex: 1 }} />
        {!post.devolvido && !post.minha && (
          <Button tipo="danger" pequeno style={{ borderWidth: 0 }} titulo={achei ? 'É meu!' : 'Eu vi!'} onPress={responder} />
        )}
      </View>

      {comentariosAbertos && (
        <Comentarios
          postId={post.id}
          sugestao={sugestao}
          aoComentar={() => setTotalComentarios((n) => n + 1)}
        />
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: { borderRadius: 20, borderWidth: 1, overflow: 'hidden' },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  semFoto: { height: 96, alignItems: 'center', justifyContent: 'center', gap: 6 },
  corpo: { paddingHorizontal: 16, paddingVertical: 14, gap: 8 },
  infos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  info: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10, maxWidth: '100%' },
  acoes: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', paddingHorizontal: 8, paddingVertical: 6, borderTopWidth: 1 },
});
