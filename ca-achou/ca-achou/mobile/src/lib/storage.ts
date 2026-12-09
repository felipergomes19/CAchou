/**
 * ARMAZENAMENTO LOCAL — guarda pequenas informações no celular.
 *
 *  - `prefs`   → coisas comuns: o tema escolhido e o endereço do servidor.
 *  - `segredo` → o token de login ("manter conectado"). No celular fica no
 *                Keychain (iPhone) / Keystore (Android), que são cofres seguros.
 *
 * É o equivalente do `Prefs.java` do cliente desktop.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/** Preferências comuns. Se der erro ao salvar/ler, simplesmente segue sem elas. */
export const prefs = {
  get: (chave: string) => AsyncStorage.getItem(chave).catch(() => null),
  set: (chave: string, valor: string) => AsyncStorage.setItem(chave, valor).catch(() => undefined),
  remove: (chave: string) => AsyncStorage.removeItem(chave).catch(() => undefined),
};

/** Guarda segredos. Na web (só para testes) usa o AsyncStorage, pois o cofre não existe lá. */
export const segredo = {
  async get(chave: string): Promise<string | null> {
    try {
      return Platform.OS === 'web' ? await AsyncStorage.getItem(chave) : await SecureStore.getItemAsync(chave);
    } catch {
      return null;
    }
  },
  async set(chave: string, valor: string) {
    try {
      if (Platform.OS === 'web') await AsyncStorage.setItem(chave, valor);
      else await SecureStore.setItemAsync(chave, valor);
    } catch {
      // sem persistência: o login vale só até fechar o app
    }
  },
  async remove(chave: string) {
    try {
      if (Platform.OS === 'web') await AsyncStorage.removeItem(chave);
      else await SecureStore.deleteItemAsync(chave);
    } catch {
      // nada a fazer
    }
  },
};
