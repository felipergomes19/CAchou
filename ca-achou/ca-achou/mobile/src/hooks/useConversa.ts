/** useConversa — os dados de UMA conversa (publicação, outra pessoa, se o item já foi devolvido). */
import { useIsFocused } from 'expo-router';
import { useCallback, useState } from 'react';
import { api } from '@/lib/api';
import type { Conversa } from '@/lib/types';
import { useSondagem } from './useSondagem';

export function useConversa(id: number) {
  const [conversa, setConversa] = useState<Conversa | null>(null);
  const [erro, setErro] = useState<string | null>(null); // ex.: "Você não participa desta conversa."
  const emFoco = useIsFocused();

  const buscar = useCallback(async () => {
    try {
      setConversa(await api.conversa(id));
      setErro(null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível abrir a conversa.');
    }
  }, [id]);

  useSondagem(buscar, 15_000, emFoco); // se o dono marcar "devolvido", o aviso aparece sozinho
  return { conversa, erro };
}
