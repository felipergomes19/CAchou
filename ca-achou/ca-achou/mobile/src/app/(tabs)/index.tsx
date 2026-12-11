/**
 * INÍCIO (FEED) — a lista de itens perdidos e achados, com filtros e busca.
 *
 * Em telas grandes o feed vira duas colunas de cartões e, no tamanho largo, ganha a barra lateral da direita
 * (Contato direto + Perdidos).
 *
 * Divisão do trabalho:
 *   - useFeed (hooks/)               → busca as publicações no servidor, página por página;
 *   - FiltrosDoFeed (components/feed) → o topo: busca, tipo, categorias;
 *   - PostCard (components/)         → cada cartão da lista.
 * Esta tela só liga as três coisas.
 */
import React, { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Button } from '@/components/Button';
import { ContatoDireto } from '@/components/feed/ContatoDireto';
import { FiltrosDoFeed } from '@/components/feed/FiltrosDoFeed';
import { ListaVazia } from '@/components/feed/ListaVazia';
import { UltimosPerdidos } from '@/components/feed/UltimosPerdidos';
import { PostCard } from '@/components/PostCard';
import { useAtraso } from '@/hooks/useAtraso';
import { useFeed } from '@/hooks/useFeed';
import { useLayout } from '@/hooks/useLayout';
import { api } from '@/lib/api';
import type { Categoria, Filtro } from '@/lib/types';

export default function Feed() {
  const { grande, largo } = useLayout();
  const colunas = grande ? 2 : 1;       // telas grandes: dois cartões por linha
  const margem = grande ? 8 : 16;       // em duas colunas, cada cartão ganha 8 px de cada lado
  const lista = useRef<FlatList>(null);
  // filtros escolhidos (a busca é tratada à parte, porque espera a pessoa parar de digitar)
  const [filtro, setFiltro] = useState<Filtro>({ tipo: null, categoria: null, subcategoria: null, somenteAbertos: false });
  const [textoBusca, setTextoBusca] = useState('');
  const busca = useAtraso(textoBusca, 300);

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  useEffect(() => {
    api.categorias().then(setCategorias).catch(() => undefined);
  }, []);

  const feed = useFeed({ ...filtro, busca });

  /** Muda só os filtros informados: mudar({ tipo: 'PERDI' }) mantém os demais. */
  function mudar(alteracao: Partial<Filtro>) {
    setFiltro((atual) => ({ ...atual, ...alteracao }));
  }

  /** "Ver todos os perdidos" (barra lateral): aplica o filtro e volta ao topo da lista. */
  function verTodosOsPerdidos() {
    mudar({ tipo: 'PERDI' });
    lista.current?.scrollToOffset({ offset: 0, animated: true });
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ flex: 1, flexDirection: 'row' }}>
        <FlatList
          ref={lista}
          key={`colunas-${colunas}`} // o FlatList não aceita mudar o número de colunas "ao vivo"
          style={{ flex: 1 }}
          numColumns={colunas}
          data={feed.itens}
          keyExtractor={(post) => String(post.id)}
          renderItem={({ item }) => (
            <View style={grande ? { flex: 1, maxWidth: '50%', padding: 8 } : undefined}>
              <PostCard post={item} aoMudar={feed.recarregar} />
            </View>
          )}
          ListHeaderComponent={
            <View style={{ padding: grande ? 8 : 0 }}>
              <FiltrosDoFeed
                filtro={filtro}
                mudar={mudar}
                textoBusca={textoBusca}
                setTextoBusca={setTextoBusca}
                categorias={categorias}
                total={feed.carregando ? null : feed.total}
              />
            </View>
          }
          ListEmptyComponent={<ListaVazia carregando={feed.carregando} />}
          ListFooterComponent={feed.temMais ? <Button titulo="Carregar mais" tipo="ghost" onPress={feed.carregarMais} /> : undefined}
          ItemSeparatorComponent={grande ? undefined : () => <View style={{ height: 16 }} />}
          contentContainerStyle={{ padding: margem, paddingBottom: 40 }}
          onEndReached={feed.carregarMais}   // chegou ao fim da lista: busca a próxima página
          onEndReachedThreshold={0.6}
          refreshing={feed.atualizando}      // "puxar para atualizar"
          onRefresh={feed.puxarParaAtualizar}
          keyboardShouldPersistTaps="handled"
        />

        {/* barra lateral da direita: só no tamanho largo */}
        {largo && (
          <ScrollView style={{ width: 360, flexGrow: 0, flexShrink: 0 }}contentContainerStyle={{ padding: 16, paddingLeft: 8, paddingBottom: 40, gap: 16 }}>
            <ContatoDireto />
            <UltimosPerdidos aoVerTodos={verTodosOsPerdidos} />
          </ScrollView>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
