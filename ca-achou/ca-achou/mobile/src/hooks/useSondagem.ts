import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

/**
 * Sondagem ("polling") — chama `funcao` agora e depois a cada `ms` milissegundos.
 * Pausa sozinha quando o app vai para segundo plano (ou a aba do navegador fica escondida)
 * e retoma quando a pessoa volta. Devolve uma função que cancela tudo.
 */
export function iniciarSondagem(funcao: () => void, ms: number): () => void {
  let relogio: ReturnType<typeof setInterval> | null = null;

  const ligar = () => {
    if (relogio) return;
    funcao(); // já busca na hora (também ao voltar do segundo plano)
    relogio = setInterval(funcao, ms);
  };
  const desligar = () => {
    if (relogio) clearInterval(relogio);
    relogio = null;
  };

  if (AppState.currentState === 'active') ligar();
  const assinatura = AppState.addEventListener('change', (estado) => (estado === 'active' ? ligar() : desligar()));

  return () => {
    desligar();
    assinatura.remove();
  };
}

/** Versão para componentes: só roda enquanto `ativo` for true (ex.: a tela está em foco). */
export function useSondagem(funcao: () => void, ms: number, ativo = true) {
  const ultima = useRef(funcao);
  useEffect(() => {
    ultima.current = funcao; // sempre chama a versão mais recente da função
  });

  useEffect(() => {
    if (!ativo) return;
    return iniciarSondagem(() => ultima.current(), ms);
  }, [ms, ativo]);
}
