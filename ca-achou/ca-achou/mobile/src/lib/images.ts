/**
 * FOTOS — escolher da câmera/galeria e reduzir o tamanho antes de enviar.
 *
 * O backend aceita JPG, PNG ou WebP de até 5 MB. Para ficar rápido e nunca passar do limite,
 * o app reduz a foto (item: até 1280 px; perfil: 512 px quadrada) e envia como JPEG.
 */
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Alert } from 'react-native';

export interface Foto {
  uri: string; // caminho do arquivo no celular
}

/** Reduz a imagem para no máximo `maxLado` pixels e converte para JPEG. */
async function reduzir(uri: string, maxLado: number): Promise<Foto> {
  const contexto = ImageManipulator.manipulate(uri, { maxWidth: maxLado, maxHeight: maxLado });
  const imagem = await contexto.renderAsync();
  const resultado = await imagem.saveAsync({ format: SaveFormat.JPEG, compress: 0.85 });
  return { uri: resultado.uri };
}

/** Pede permissão e abre a câmera ou a galeria. Devolve o caminho da foto, ou null se cancelou. */
async function abrir(origem: 'camera' | 'galeria', quadrado: boolean): Promise<string | null> {
  const permissao =
    origem === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permissao.granted) {
    Alert.alert(
      'Permissão necessária',
      origem === 'camera'
        ? 'Permita o acesso à câmera nas configurações do celular.'
        : 'Permita o acesso às fotos nas configurações do celular.',
    );
    return null;
  }

  const opcoes: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    allowsEditing: quadrado, // foto de perfil: o usuário recorta em quadrado
    aspect: quadrado ? [1, 1] : undefined,
    quality: 0.9,
  };
  const resultado =
    origem === 'camera'
      ? await ImagePicker.launchCameraAsync(opcoes)
      : await ImagePicker.launchImageLibraryAsync(opcoes);

  return resultado.canceled || !resultado.assets?.[0] ? null : resultado.assets[0].uri;
}

/**
 * Pergunta "Câmera ou galeria?", abre a escolhida e devolve a foto já reduzida.
 * Devolve null se a pessoa cancelar.
 */
export function escolherFoto(opcoes: { quadrado: boolean; maxLado: number }): Promise<Foto | null> {
  return new Promise((resolver) => {
    async function seguir(origem: 'camera' | 'galeria') {
      try {
        const uri = await abrir(origem, opcoes.quadrado);
        resolver(uri ? await reduzir(uri, opcoes.maxLado) : null);
      } catch {
        Alert.alert('Não foi possível usar a imagem', 'Tente outra foto.');
        resolver(null);
      }
    }

    Alert.alert(
      'Foto',
      'De onde vem a imagem?',
      [
        { text: 'Câmera', onPress: () => seguir('camera') },
        { text: 'Galeria', onPress: () => seguir('galeria') },
        { text: 'Cancelar', style: 'cancel', onPress: () => resolver(null) },
      ],
      { cancelable: true, onDismiss: () => resolver(null) },
    );
  });
}
