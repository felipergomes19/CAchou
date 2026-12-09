/**
 * CORES E FONTES do CAchou? — as mesmas do cliente desktop (client/.../css/achou.css).
 *
 * Cores da marca: azul-marinho #1b3057 · vermelho #e00008 · azul-claro #8099c8.
 * Existem 3 paletas: clara, escura e preta (OLED, para telas que apagam o pixel preto).
 */
export interface Palette {
  navy: string;     // azul-marinho da marca (cabeçalho, botões escuros)
  navy2: string;    // azul-marinho mais escuro
  sh: string;       // azul-claro (bordas e sombras de destaque)
  red: string;      // vermelho da marca (botão principal)
  red2: string;     // vermelho claro (mensagens de erro)
  bg: string;       // fundo da tela
  card: string;     // fundo dos cartões
  ink: string;      // cor do texto principal
  mute: string;     // cor do texto secundário
  line: string;     // cor das linhas e bordas
  chip: string;     // fundo de chips e áreas discretas
  field: string;    // fundo dos campos de texto
  success: string;  // verde ("devolvido")
  accent: string;   // cor de destaque (links, foco do campo)
  redSoft: string;  // vermelho transparente (item selecionado)
  dark: boolean;    // true nas paletas escuras
}

export const light: Palette = {
  navy: '#1b3057', navy2: '#101d36', sh: '#8099c8', red: '#e00008', red2: '#ff6068',
  bg: '#f4f7fc', card: '#ffffff', ink: '#0f172a', mute: '#64748b', line: '#e2e8f0', chip: '#f1f5f9',
  field: '#f8fafc', success: '#16a34a', accent: '#1b3057', redSoft: 'rgba(224,0,8,0.08)', dark: false,
};

export const dark: Palette = {
  navy: '#1b3057', navy2: '#101d36', sh: '#8099c8', red: '#e00008', red2: '#ff6068',
  bg: '#0b1329', card: '#132042', ink: '#f1f5f9', mute: '#94a3b8', line: '#1e2e5c', chip: '#1a2952',
  field: '#0f1a38', success: '#22c55e', accent: '#8099c8', redSoft: 'rgba(255,96,104,0.14)', dark: true,
};

export const black: Palette = {
  navy: '#101c38', navy2: '#0a1226', sh: '#8099c8', red: '#e00008', red2: '#ff6068',
  bg: '#000000', card: '#0d0d11', ink: '#f8fafc', mute: '#8e9bae', line: '#1f222e', chip: '#161822',
  field: '#08080b', success: '#22c55e', accent: '#8099c8', redSoft: 'rgba(255,96,104,0.14)', dark: true,
};

/** Nomes das fontes (carregadas em app/_layout.tsx). Corpo: Plus Jakarta Sans. Títulos: Archivo. */
export const FONTS = {
  body: 'PlusJakartaSans_400Regular',
  semi: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extra: 'PlusJakartaSans_800ExtraBold',
  title: 'Archivo_800ExtraBold',
  brand: 'Archivo_900Black_Italic', // a "marca": itálico bem grosso
};
