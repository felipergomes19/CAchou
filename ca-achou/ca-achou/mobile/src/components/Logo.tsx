/**
 * Logo — a lupa do "Achou?", desenhada em SVG (fica nítida em qualquer tamanho).
 * Mesma geometria do `Logo.java` do cliente desktop (área de desenho 60 x 80).
 */
import React from 'react';
import Svg, { Circle, Line } from 'react-native-svg';

export function Logo({ altura = 44, anel = '#ffffff' }: { altura?: number; anel?: string }) {
  const escala = altura / 80;

  // O "anel" da lupa é um círculo com um pedacinho aberto (traço tracejado).
  // Desenhamos dois: um azul-claro de sombra e outro na cor `anel`, deslocado.
  const aro = (centroX: number, cor: string) => (
    <Circle
      cx={centroX} cy={28} r={20} fill="none" stroke={cor} strokeWidth={8}
      strokeDasharray="108 17.7" strokeLinecap="round" transform={`rotate(25 ${centroX} 28)`}
    />
  );

  return (
    <Svg width={60 * escala} height={altura} viewBox="0 0 60 80">
      {aro(26, '#8099c8')}
      {aro(29, anel)}
      {/* cabo da lupa: sombra clara e traço vermelho por cima */}
      <Line x1={19} y1={59} x2={13} y2={73} stroke="#ff6068" strokeWidth={9} strokeLinecap="round" />
      <Line x1={21} y1={58} x2={15} y2={72} stroke="#e00008" strokeWidth={9} strokeLinecap="round" />
    </Svg>
  );
}
