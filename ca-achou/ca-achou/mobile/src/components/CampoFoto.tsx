/**
 * CampoFoto — a caixa tracejada "toque para tirar ou escolher uma foto" (tela Publicar).
 * Depois de escolhida, mostra a prévia e um botão para remover.
 */
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { escolherFoto, type Foto } from '@/lib/images';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from './Button';
import { Icon } from './Icon';
import { Txt } from './Txt';

export function CampoFoto({ foto, setFoto }: { foto: Foto | null; setFoto: (f: Foto | null) => void }) {
  const { c } = useTheme();

  async function escolher() {
    const escolhida = await escolherFoto({ quadrado: false, maxLado: 1280 });
    if (escolhida) setFoto(escolhida);
  }

  return (
    <View style={{ gap: 6 }}>
      <Txt v="label">Foto do item (opcional)</Txt>

      <Pressable onPress={escolher} style={[estilos.zona, { backgroundColor: c.field, borderColor: c.line }]}>
        {foto ? (
          <Image source={{ uri: foto.uri }} style={{ width: '100%', height: 180, borderRadius: 10 }} contentFit="cover" />
        ) : (
          <>
            <Icon name="camera" size={26} color={c.mute} />
            <Txt v="smallMuted">Toque para tirar ou escolher uma foto</Txt>
          </>
        )}
      </Pressable>

      {foto && <Button tipo="text" pequeno titulo="Remover foto" onPress={() => setFoto(null)} style={{ alignSelf: 'flex-start' }} />}
    </View>
  );
}

const estilos = StyleSheet.create({
  zona: {
    borderWidth: 2, borderStyle: 'dashed', borderRadius: 14, padding: 14,
    alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 96,
  },
});
