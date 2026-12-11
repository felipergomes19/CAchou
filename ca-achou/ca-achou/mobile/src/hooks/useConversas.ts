/**
 * useConversas — a lista das minhas conversas (mais recente primeiro).
 *
 * Atualiza ao abrir/voltar para a tela, a cada ~15 s enquanto ela está em foco e quando alguém avisa
 * (`atualizarChat()`, depois de ler ou enviar mensagens). Não usa WebSocket: é só "perguntar de tempos em tempos".
 */
import { useIsFocused } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { aoMudarChat } from '@/lib/events';
import type { Conversa } from '@/lib/types';
import { useSondagem } from './useSondagem';

const INTERVALO_MS = 15_000;

export function useConversas() {
  const [conversas, setConversas] = useState<Conversa[] | null>(null); // null = ainda carregando
  const [falhou, setFalhou] = useState(false);
  const emFoco = useIsFocused();

  const buscar = useCallback(async () => {
    try {
      setConversas(await api.conversas());
      setFalhou(false);
    } catch {
      setFalhou(true); // mantém a lista que já estava na tela
    }
  }, []);

  useSondagem(buscar, INTERVALO_MS, emFoco); // buscar já ao entrar na tela e depois a cada 15 s
  useEffect(() => aoMudarChat(buscar), [buscar]);

  return { conversas, falhou, recarregar: buscar };
}
