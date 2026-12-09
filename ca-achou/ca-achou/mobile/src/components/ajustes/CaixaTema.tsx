/** CaixaTema — escolhe a aparência: Automático, Claro, Escuro ou Preto OLED. */
import React from 'react';
import { MODOS, useTheme } from '@/theme/ThemeProvider';
import { Box } from '../Box';
import { Segmentado } from '../Chips';

export function CaixaTema() {
  const { modo, setModo } = useTheme();

  return (
    <Box titulo="Tema visual" subtitulo="Personalize a aparência conforme sua preferência.">
      <Segmentado
        opcoes={MODOS.map((m) => m.rotulo)}
        indice={MODOS.findIndex((m) => m.modo === modo)}
        onChange={(i) => setModo(MODOS[i].modo)}
      />
    </Box>
  );
}
