import { useEffect, useState } from 'react';

/**
 * Devolve o `valor` só depois de ele ficar parado por `ms` milissegundos.
 * Usado na busca: em vez de consultar o servidor a cada letra digitada,
 * espera a pessoa parar de digitar (300 ms, igual ao desktop).
 */
export function useAtraso<T>(valor: T, ms: number): T {
  const [atrasado, setAtrasado] = useState(valor);

  useEffect(() => {
    const cronometro = setTimeout(() => setAtrasado(valor), ms);
    return () => clearTimeout(cronometro); // digitou de novo? cancela e recomeça a contagem
  }, [valor, ms]);

  return atrasado;
}
