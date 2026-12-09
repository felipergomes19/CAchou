/**
 * INÍCIO (FEED) — a lista de itens perdidos e achados, com filtros e busca.
 *
 * Divisão do trabalho:
 *   - useFeed (hooks/)               → busca as publicações no servidor, página por página;
 *   - FiltrosDoFeed (components/feed) → o topo: busca, tipo, categorias;
 *   - PostCard (components/)         → cada cartão da lista.
 * Esta tela só liga as três coisas.
 */
import React, { useEffect, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, View } from 'react-native';
import { Button } from '@/components/Button';
import { FiltrosDoFeed } from '@/components/feed/FiltrosDoFeed';
import { ListaVazia } from '@/components/feed/ListaVazia';
import { PostCard } from '@/components/PostCard';
import { useAtraso } from '@/hooks/useAtraso';
import { useFeed } from '@/hooks/useFeed';
import { api } from '@/lib/api';
import type { Categoria, Filtro } from '@/lib/types';

export default function Feed() {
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

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <FlatList
        data={feed.itens}
        keyExtractor={(post) => String(post.id)}
        renderItem={({ item }) => <PostCard post={item} aoMudar={feed.recarregar} />}
        ListHeaderComponent={
          <FiltrosDoFeed
            filtro={filtro}
            mudar={mudar}
            textoBusca={textoBusca}
            setTextoBusca={setTextoBusca}
            categorias={categorias}
            total={feed.carregando ? null : feed.total}
          />
        }
        ListEmptyComponent={<ListaVazia carregando={feed.carregando} />}
        ListFooterComponent={feed.temMais ? <Button titulo="Carregar mais" tipo="ghost" onPress={feed.carregarMais} /> : undefined}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        onEndReached={feed.carregarMais}   // chegou ao fim da lista: busca a próxima página
        onEndReachedThreshold={0.6}
        refreshing={feed.atualizando}      // "puxar para atualizar"
        onRefresh={feed.puxarParaAtualizar}
        keyboardShouldPersistTaps="handled"
      />
    </KeyboardAvoidingView>
  );
}
