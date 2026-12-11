/**
 * useAbrirConversa — devolve a função que abre uma conversa já existente.
 *
 *   celular → tela cheia (conversa/[id]);
 *   médio/largo → dentro da aba Mensagens, ao lado da lista.
 * `sugestao` é um texto que já vem escrito no campo (sem ser enviado).
 */
import { router } from 'expo-router';
import { useCallback } from 'react';
import { useLayout } from './useLayout';

export function useAbrirConversa() {
  const { celular } = useLayout();

  return useCallback((id: number, sugestao?: string) => {
    const params = sugestao ? { id: String(id), sugestao } : { id: String(id) };
    if (celular) router.push({ pathname: '/conversa/[id]', params });
    else router.navigate({ pathname: '/mensagens', params });
  }, [celular]);
}
