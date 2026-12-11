import { useWindowDimensions } from 'react-native';

/** Largura máxima do conteúdo em telas grandes (navegador / tablet). */
export const LARGURA_MAXIMA = 1320;

export type Tamanho = 'celular' | 'medio' | 'largo';

/**
 * useLayout — diz em que tamanho de tela o app está, para escolher o layout.
 *
 *   celular → menos de 700 px   : coluna única + abas embaixo;
 *   medio   → de 700 a 999 px   : menu lateral compacto + conteúdo centralizado (tablet, janela estreita);
 *   largo   → 1000 px ou mais   : menu lateral completo + barras laterais (navegador no computador).
 *
 * `grande` vale para medio e largo. Acompanha o redimensionamento da janela e a rotação do aparelho.
 */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  const tamanho: Tamanho = width < 700 ? 'celular' : width < 1000 ? 'medio' : 'largo';

  return {
    tamanho,
    largura: width,
    altura: height,
    celular: tamanho === 'celular',
    medio: tamanho === 'medio',
    largo: tamanho === 'largo',
    grande: tamanho !== 'celular',
  };
}
