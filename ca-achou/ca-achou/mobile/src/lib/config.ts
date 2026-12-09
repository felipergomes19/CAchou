/**
 * ENDEREÇO DO SERVIDOR (backend).
 *
 * No celular, "localhost" é o próprio celular — e não o seu computador.
 * Por isso o app descobre o endereço da API nesta ordem:
 *
 *   1) o que a pessoa salvou na tela de login ("Servidor: ...");
 *   2) a variável EXPO_PUBLIC_API_URL (arquivo .env — veja .env.example);
 *   3) em desenvolvimento: o IP do computador que está rodando o Expo + porta 8080;
 *   4) http://localhost:8080 (só funciona em emulador ou na web).
 *
 * No cliente desktop isso é o `Ctx.API_URL`.
 */
import Constants from 'expo-constants';
import { prefs } from './storage';

const CHAVE_SALVA = 'api';

/** Endereço "de fábrica" (opções 2, 3 e 4 da lista acima). */
function enderecoPadrao(): string {
  const doEnv = process.env.EXPO_PUBLIC_API_URL;
  if (doEnv) return doEnv;

  // hostUri parece "192.168.0.10:8081": pegamos só o IP e usamos a porta do backend.
  const ipDoComputador = Constants.expoConfig?.hostUri?.split(':')[0];
  if (ipDoComputador) return `http://${ipDoComputador}:8080`;

  return 'http://localhost:8080';
}

/** Tira espaços e a barra final ("http://x.com/" vira "http://x.com"). */
function limpar(url: string) {
  return url.trim().replace(/\/+$/, '');
}

let enderecoAtual = limpar(enderecoPadrao());

/** Endereço que o app está usando agora. */
export function apiBase() {
  return enderecoAtual;
}

/** Chamado quando o app abre: usa o endereço salvo pela pessoa, se existir. */
export async function carregarApiBase() {
  const salvo = await prefs.get(CHAVE_SALVA);
  if (salvo) enderecoAtual = limpar(salvo);
  return enderecoAtual;
}

/** Salva um novo endereço. Se vier vazio, volta ao padrão. */
export async function definirApiBase(url: string) {
  const novo = limpar(url);

  if (!novo) {
    await prefs.remove(CHAVE_SALVA);
    enderecoAtual = limpar(enderecoPadrao());
    return enderecoAtual;
  }

  // se a pessoa digitou só "192.168.0.10:8080", acrescenta o "http://"
  const completo = /^https?:\/\//i.test(novo) ? novo : `http://${novo}`;
  await prefs.set(CHAVE_SALVA, completo);
  enderecoAtual = completo;
  return enderecoAtual;
}
