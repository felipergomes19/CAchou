/**
 * useFeed — busca as publicações do feed, página por página.
 *
 * A tela do feed só diz QUAIS filtros quer; este hook cuida de:
 *   - buscar a primeira página sempre que um filtro muda;
 *   - buscar as páginas seguintes ("carregar mais");
 *   - recarregar quando outra tela avisa que algo mudou (publicou, excluiu...);
 *   - "puxar para atualizar".
 *
 * Equivale ao `FeedView.carregar()` do cliente desktop (10 itens por página).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { aoMudarFeed } from '@/lib/events';
import type { Filtro, Publicacao } from '@/lib/types';
import { useToast } from '@/state/Toast';

const TAMANHO_PAGINA = 10;

export function useFeed(filtro: Filtro) {
  const { erro } = useToast();

  const [itens, setItens] = useState<Publicacao[]>([]);
  const [total, setTotal] = useState(0);
  const [temMais, setTemMais] = useState(false);
  const [carregando, setCarregando] = useState(true);   // primeira carga (mostra o "rodando")
  const [atualizando, setAtualizando] = useState(false); // "puxar para atualizar"

  // Anotações que NÃO precisam redesenhar a tela (por isso são "refs", não "state"):
  const proximaPagina = useRef(0);    // qual página buscar a seguir
  const versao = useRef(0);           // sobe 1 a cada recarga; respostas de versões antigas são descartadas
  const buscandoAgora = useRef(false); // evita pedir duas páginas ao mesmo tempo

  const { tipo, categoria, subcategoria, busca, somenteAbertos } = filtro;

  /** `recomecar = true` busca do zero (página 0); `false` busca a próxima página. */
  const carregar = useCallback(async (recomecar: boolean) => {
    if (recomecar) {
      proximaPagina.current = 0;
      versao.current += 1;
      buscandoAgora.current = false;
    }
    if (buscandoAgora.current) return;
    buscandoAgora.current = true;

    const minhaVersao = versao.current;
    const paginaPedida = proximaPagina.current;

    try {
      const resposta = await api.listar(
        { tipo, categoria, subcategoria, busca, somenteAbertos },
        paginaPedida,
        TAMANHO_PAGINA,
      );

      // Se o filtro mudou enquanto esperávamos, essa resposta já é velha: ignora.
      if (minhaVersao !== versao.current) return;

      // página 0 substitui a lista; as outras são acrescentadas no fim
      setItens((atual) => (paginaPedida === 0 ? resposta.itens : [...atual, ...resposta.itens]));
      setTotal(resposta.total);
      setTemMais(resposta.pagina + 1 < resposta.totalPaginas);
      proximaPagina.current = resposta.pagina + 1;
    } catch (e) {
      if (minhaVersao === versao.current) erro(e);
    } finally {
      if (minhaVersao === versao.current) {
        buscandoAgora.current = false;
        setCarregando(false);
        setAtualizando(false);
      }
    }
  }, [tipo, categoria, subcategoria, busca, somenteAbertos, erro]);

  // recarrega do zero sempre que algum filtro muda...
  useEffect(() => {
    carregar(true);
  }, [carregar]);

  // ...e quando outra tela avisa que o feed mudou
  useEffect(() => aoMudarFeed(() => carregar(true)), [carregar]);

  return {
    itens,
    total,
    temMais,
    carregando,
    atualizando,
    recarregar: () => carregar(true),
    carregarMais: () => {
      if (temMais && !buscandoAgora.current) carregar(false);
    },
    puxarParaAtualizar: () => {
      setAtualizando(true);
      carregar(true);
    },
  };
}
