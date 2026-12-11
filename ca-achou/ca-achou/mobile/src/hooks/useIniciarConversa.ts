/**
 * useIniciarConversa — o que acontece ao tocar em "É meu!" (item achado) ou "Eu vi!" (item perdido):
 * cria a conversa com quem publicou (ou reaproveita a que já existe) e abre o chat com uma sugestão
 * escrita no campo. A sugestão NÃO é enviada: a pessoa confere e toca em enviar.
 */
import { useCallback, useState } from 'react';
import { api } from '@/lib/api';
import { atualizarChat } from '@/lib/events';
import type { Tipo } from '@/lib/types';
import { useToast } from '@/state/Toast';
import { useAbrirConversa } from './useAbrirConversa';

export function useIniciarConversa() {
  const { erro } = useToast();
  const abrirConversa = useAbrirConversa();
  const [iniciandoId, setIniciandoId] = useState<number | null>(null); // id da publicação em andamento

  const iniciar = useCallback(async (post: { id: number; tipo: Tipo; titulo: string }) => {
    if (iniciandoId !== null) return;
    setIniciandoId(post.id);
    try {
      const conversa = await api.iniciarConversa(post.id);
      atualizarChat();
      abrirConversa(
        conversa.id,
        post.tipo === 'ACHEI'
          ? `Oi! Acho que esse item é meu: ${post.titulo}.`
          : `Oi! Acho que vi o item que você perdeu: ${post.titulo}.`,
      );
    } catch (e) {
      erro(e);
    } finally {
      setIniciandoId(null);
    }
  }, [iniciandoId, abrirConversa, erro]);

  return { iniciar, iniciandoId };
}
