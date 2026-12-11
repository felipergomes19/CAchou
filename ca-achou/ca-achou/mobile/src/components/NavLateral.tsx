/**
 * NavLateral — o menu lateral que substitui as abas de baixo em telas grandes (navegador / tablet).
 *
 * É a "barra de abas" do Expo Router desenhada na vertical: cada item tem ícone, nome e, se houver, o selo
 * de não lidas. No tamanho médio fica compacto (ícone com o nome embaixo); no largo, ícone e nome lado a lado.
 */
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';
import { Selo } from './Selo';
import { Txt } from './Txt';

export function NavLateral({ state, descriptors, emitter, navigateToTab, compacto }: BottomTabBarProps & { compacto: boolean }) {
  const { c } = useTheme();

  return (
    <View style={[estilos.coluna, { width: compacto ? 92 : 240 }]}>
      <View style={[estilos.cartao, { backgroundColor: c.card, borderColor: c.line }]}>
        {state.routes.map((rota, i) => {
          const { options } = descriptors[rota.key];
          const ativo = state.index === i;
          const cor = ativo ? '#fff' : c.mute;
          const selo = typeof options.tabBarBadge === 'number' ? options.tabBarBadge : 0;

          function abrir() {
            const evento = emitter.emit({ type: 'tabPress', target: rota.key, canPreventDefault: true });
            if (!ativo && !evento.defaultPrevented) navigateToTab(rota.key);
          }

          return (
            <Pressable
              key={rota.key}
              onPress={abrir}
              accessibilityRole="tab"
              accessibilityState={{ selected: ativo }}
              accessibilityLabel={options.title}
              style={[
                estilos.item,
                compacto && estilos.itemCompacto,
                ativo ? { backgroundColor: c.navy, borderColor: c.dark ? c.sh : c.navy } : { borderColor: 'transparent' },
              ]}>
              <View>
                {options.tabBarIcon?.({ focused: ativo, color: cor, size: 21 })}
                {compacto && <Selo valor={selo} style={estilos.seloCanto} />}
              </View>
              <Txt style={{ fontFamily: FONTS.extra, fontSize: compacto ? 11.5 : 14, color: ativo ? '#fff' : c.ink }} numberOfLines={1}>
                {options.title}
              </Txt>
              {!compacto && <View style={{ flex: 1 }} />}
              {!compacto && <Selo valor={selo} />}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  coluna: { padding: 16, paddingRight: 0 },
  cartao: { borderRadius: 20, borderWidth: 1, padding: 10, gap: 4 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, borderWidth: 1.5, paddingVertical: 11, paddingHorizontal: 14 },
  itemCompacto: { flexDirection: 'column', gap: 4, paddingHorizontal: 4, paddingVertical: 10 },
  seloCanto: { position: 'absolute', top: -8, right: -14 },
});
