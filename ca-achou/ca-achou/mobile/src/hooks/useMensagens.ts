/**
 * useMensagens — as mensagens de uma conversa, em ordem (as mais antigas primeiro).
 *
 * Na primeira vez busca tudo; depois pergunta ao servidor a cada ~4 s só pelo que é novo
 * (`?depois=<id da última mensagem>`). Para sozinho quando a tela sai de foco ou o app vai para segundo plano.
 * Cada busca também marca como lidas as mensagens do outro (o selo do sino diminui).
 */
import { useIsFocused } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { atualizarChat } from '@/lib/events';
import type { ChatMensagem } from '@/lib/types';
import { useSondagem } from './useSondagem';

const INTERVALO_MS = 4_000;

/** Junta mensagens novas às que já temos, sem repetir e sempre em ordem de id. */
function juntar(atuais: ChatMensagem[] | null, novas: ChatMensagem[]) {
  const ids = new Set((atuais ?? []).map((m) => m.id));
  return [...(atuais ?? []), ...novas.filter((m) => !ids.has(m.id))].sort((a, b) => a.id - b.id);
}

export function useMensagens(conversaId: number) {
  const [mensagens, setMensagens] = useState<ChatMensagem[] | null>(null); // null = carregando
  const [erro, setErro] = useState<string | null>(null);                    // só na primeira carga
  const ultimoId = useRef(0);        // id da última mensagem que o SERVIDOR já nos entregou
  const buscando = useRef(false);    // evita duas buscas ao mesmo tempo
  const emFoco = useIsFocused();

  const buscar = useCallback(async () => {
    if (buscando.current) return;
    buscando.current = true;
    try {
      const novas = await api.mensagens(conversaId, ultimoId.current || undefined);
      setErro(null);
      setMensagens((atuais) => juntar(atuais, novas));
      if (novas.length > 0) {
        ultimoId.current = novas[novas.length - 1].id;
        atualizarChat(); // o servidor marcou como lidas: atualiza selo e lista de conversas
      }
    } catch (e) {
      // se já temos mensagens na tela, ignora (a próxima busca tenta de novo); só avisa se nada carregou
      setErro(e instanceof Error ? e.message : 'Não foi possível carregar as mensagens.');
    } finally {
      buscando.current = false;
    }
  }, [conversaId]);

  useSondagem(buscar, INTERVALO_MS, emFoco);

  /** Envia uma mensagem. Se o servidor recusar, o erro sobe para quem chamou (o texto digitado é mantido). */
  const enviar = useCallback(async (texto: string) => {
    const nova = await api.enviarMensagem(conversaId, texto);
    // NÃO mexe em `ultimoId`: se o outro respondeu antes, a próxima busca ainda traz essa mensagem
    setMensagens((atuais) => juntar(atuais, [nova]));
    atualizarChat();
  }, [conversaId]);

  return { mensagens, erro: mensagens === null ? erro : null, enviar, recarregar: buscar };
}
