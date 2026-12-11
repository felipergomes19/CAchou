/**
 * useNaoLidas — quantas mensagens do chat ainda não foram lidas (o número do selo do sino e da aba Mensagens).
 *
 * O número é compartilhado: mesmo que o sino, a aba e o menu lateral usem este hook ao mesmo tempo,
 * só existe UMA consulta ao servidor a cada ~15 s (e ela para quando ninguém está usando).
 */
import { useSyncExternalStore } from 'react';
import { api } from '@/lib/api';
import { aoMudarChat } from '@/lib/events';
import { iniciarSondagem } from './useSondagem';

const INTERVALO_MS = 15_000;

let total = 0;
const ouvintes = new Set<() => void>();
let parar: (() => void) | null = null;
let deixarDeOuvirChat: (() => void) | null = null;

async function buscar() {
  try {
    const resposta = await api.naoLidas();
    if (ouvintes.size > 0 && resposta.total !== total) {
      total = resposta.total;
      ouvintes.forEach((avisar) => avisar());
    }
  } catch {
    // sem rede por um instante: mantém o número anterior
  }
}

function assinar(avisar: () => void) {
  ouvintes.add(avisar);
  if (ouvintes.size === 1) {
    parar = iniciarSondagem(buscar, INTERVALO_MS);
    deixarDeOuvirChat = aoMudarChat(buscar); // leu ou enviou mensagem: atualiza já
  }
  return () => {
    ouvintes.delete(avisar);
    if (ouvintes.size === 0) {
      parar?.();
      deixarDeOuvirChat?.();
      parar = deixarDeOuvirChat = null;
      total = 0; // ao sair da conta, não deixa o número da pessoa anterior
    }
  };
}

export function useNaoLidas(): number {
  return useSyncExternalStore(assinar, () => total, () => 0);
}
