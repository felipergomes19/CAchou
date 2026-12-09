/**
 * Button — botão em formato de pílula.
 *
 * Tipos (`tipo`):
 *   primary → vermelho (ação principal)      ghost → só com borda (ação secundária)
 *   danger  → vermelho no texto (excluir)    white → branco (para usar sobre o azul)
 *   text    → só texto, sem caixa
 *
 * Outros props: `icone`, `pequeno`, `ocupado` (mostra o "rodando"), `desabilitado`.
 */
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon, type IconName } from './Icon';
import { Txt } from './Txt';

type TipoDeBotao = 'primary' | 'ghost' | 'danger' | 'white' | 'text';

export function Button({ titulo, onPress, tipo = 'primary', icone, ocupado, desabilitado, pequeno, style }: {
  titulo: string;
  onPress?: () => void;
  tipo?: TipoDeBotao;
  icone?: IconName;
  ocupado?: boolean;
  desabilitado?: boolean;
  pequeno?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useTheme();
  const bloqueado = ocupado || desabilitado;

  // cor do texto e do ícone
  let corDoTexto = c.ink;
  if (tipo === 'primary') corDoTexto = '#fff';
  else if (tipo === 'white') corDoTexto = '#1b3057';
  else if (tipo === 'danger') corDoTexto = c.red;
  else if (tipo === 'text') corDoTexto = c.accent;

  // aparência da caixa
  let caixa: ViewStyle = {};
  if (tipo === 'primary') {
    caixa = { backgroundColor: c.red, shadowColor: c.red, shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 };
  } else if (tipo === 'white') {
    caixa = { backgroundColor: '#fff' };
  } else if (tipo === 'danger') {
    caixa = { borderWidth: 1.5, borderColor: 'rgba(224,0,8,0.35)' };
  } else if (tipo === 'ghost') {
    caixa = { borderWidth: 2, borderColor: c.line };
  }

  return (
    <Pressable
      onPress={bloqueado ? undefined : onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        estilos.base,
        pequeno && estilos.pequeno,
        tipo === 'text' && estilos.soTexto,
        caixa,
        { opacity: bloqueado ? 0.55 : pressed ? 0.85 : 1 }, // apagado se bloqueado; levemente claro ao tocar
        style,
      ]}>
      {ocupado ? (
        <ActivityIndicator size="small" color={corDoTexto} />
      ) : (
        <View style={estilos.linha}>
          {icone && <Icon name={icone} size={pequeno ? 14 : 16} color={corDoTexto} />}
          <Txt style={{ color: corDoTexto, fontFamily: FONTS.extra, fontSize: pequeno || tipo === 'text' ? 12.5 : 14 }}>
            {titulo}
          </Txt>
        </View>
      )}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: { borderRadius: 999, paddingVertical: 12, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', minHeight: 44 },
  pequeno: { paddingVertical: 7, paddingHorizontal: 14, minHeight: 34 },
  soTexto: { paddingHorizontal: 10, borderRadius: 10 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 7 },
});
