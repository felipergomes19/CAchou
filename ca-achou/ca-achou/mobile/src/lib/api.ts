/**
 * API — TODA a conversa do app com o servidor está neste arquivo.
 *
 * Como ler: no fim do arquivo existe o objeto `api`, com uma linha para cada rota do backend
 * (ex.: `api.login(...)`, `api.listar(...)`). As telas só chamam essas funções.
 * Toda função devolve os dados já prontos ou lança um `ApiError` com mensagem em português.
 *
 * É o equivalente do `ApiClient.java` do cliente desktop, com as mesmas rotas.
 */
import { apiBase } from './config';
import type {
  AtualizarPerfil, AuthResponse, Cadastro, Categoria, ChatMensagem, Comentario, Conversa, Estatisticas, Filtro,
  Mensagem, NaoLidas, NovaPublicacao, Pagina, Publicacao, Usuario,
} from './types';

/** Erro da API. `status` é o código HTTP (401, 404...) ou 0 quando nem chegou a falar com o servidor. */
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// O plano gratuito da Render "dorme" depois de 15 min parado e leva ~1 min para acordar.
// Por isso esperamos até 45 segundos antes de desistir.
const TEMPO_LIMITE_MS = 45_000;

// ------------------------------------------------------------------ sessão (token de login)

let token: string | null = null;
let avisarSessaoExpirada: (() => void) | null = null;

/** Guarda o token do login; todas as chamadas seguintes o enviam sozinhas. */
export function setToken(novo: string | null) {
  token = novo;
}

/** Registra o que fazer quando o servidor disser "sessão expirada" (volta ao login). */
export function setAoExpirar(funcao: (() => void) | null) {
  avisarSessaoExpirada = funcao;
}

/** Cabeçalho de login. Também é usado para baixar fotos (o servidor só entrega fotos a quem está logado). */
export function authHeaders(): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/** Transforma "/api/arquivos/x.jpg" em "https://servidor.com/api/arquivos/x.jpg". */
export function urlAbsoluta(caminho: string) {
  return /^https?:\/\//i.test(caminho) ? caminho : apiBase() + caminho;
}

// ------------------------------------------------------------------ função base de chamada

/** Mensagem usada quando o servidor responde com erro mas sem explicar. */
function mensagemPadrao(status: number): string {
  if (status === 401) return 'Sessão expirada. Entre novamente.';
  if (status === 403) return 'Você não tem permissão para isso.';
  if (status === 404) return 'Não encontrado.';
  return `Erro inesperado no servidor (${status}).`;
}

/** O backend sempre explica o erro assim: { "erro": "texto em português" }. */
function mensagemDoErro(status: number, texto: string): string {
  try {
    const json = JSON.parse(texto);
    if (json && typeof json.erro === 'string') return json.erro;
  } catch {
    // o corpo não era JSON: usa a mensagem padrão
  }
  return mensagemPadrao(status);
}

/**
 * Faz UMA chamada HTTP ao backend.
 *  - `corpo`: objeto que vira JSON (login, cadastro, comentário...).
 *  - `foto`: bytes de uma imagem (rotas de foto usam isso em vez de JSON).
 */
async function chamar<T>(metodo: string, caminho: string, corpo?: unknown, foto?: Blob): Promise<T> {
  // 1) monta cabeçalhos e corpo
  const headers: Record<string, string> = { Accept: 'application/json', ...authHeaders() };
  let body: BodyInit | undefined;
  if (foto) {
    headers['Content-Type'] = 'application/octet-stream';
    body = foto;
  } else if (corpo !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(corpo);
  }

  // 2) envia, com limite de tempo
  const controle = new AbortController();
  const cronometro = setTimeout(() => controle.abort(), TEMPO_LIMITE_MS);
  let resposta: Response;
  try {
    resposta = await fetch(apiBase() + caminho, { method: metodo, headers, body, signal: controle.signal });
  } catch (e) {
    const demorou = (e as { name?: string })?.name === 'AbortError';
    throw new ApiError(
      0,
      demorou
        ? 'O servidor demorou para responder. Ele pode estar acordando — tente de novo em instantes.'
        : `Não foi possível conectar ao servidor (${apiBase()}). Verifique sua internet e o endereço do servidor.`,
    );
  } finally {
    clearTimeout(cronometro);
  }

  // 3) lê a resposta
  const texto = await resposta.text();

  if (resposta.ok) {
    if (!texto) return undefined as T; // ex.: DELETE não devolve nada
    try {
      return JSON.parse(texto) as T;
    } catch {
      throw new ApiError(0, 'Resposta inesperada do servidor.');
    }
  }

  // 4) deu erro
  // 401 com token = a sessão (12 h) expirou. Login errado também é 401, mas aí ainda não há token.
  if (resposta.status === 401 && token && avisarSessaoExpirada) avisarSessaoExpirada();
  throw new ApiError(resposta.status, mensagemDoErro(resposta.status, texto));
}

/** Lê o arquivo de foto do celular (pelo caminho) e devolve seus bytes. */
async function bytesDaFoto(uri: string): Promise<Blob> {
  const resposta = await fetch(uri);
  return resposta.blob();
}

/** Deixa o texto seguro para ir na URL (ex.: "Fones de ouvido" → "Fones%20de%20ouvido"). */
const paraUrl = (valor: string) => encodeURIComponent(valor.trim());

// ------------------------------------------------------------------ as rotas do backend

export const api = {
  // ---- conta e login (rotas públicas)
  login: (rm: string, senha: string) => chamar<AuthResponse>('POST', '/api/auth/login', { rm, senha }),
  cadastrar: (dados: Cadastro) => chamar<AuthResponse>('POST', '/api/auth/cadastro', dados),
  esqueciSenha: (rm: string) => chamar<Mensagem>('POST', '/api/auth/esqueci-senha', { rm }),
  redefinirSenha: (rm: string, codigo: string, novaSenha: string) =>
    chamar<Mensagem>('POST', '/api/auth/redefinir-senha', { rm, codigo, novaSenha }),
  cursos: () => chamar<string[]>('GET', '/api/cursos'),
  categorias: () => chamar<Categoria[]>('GET', '/api/categorias'),

  // ---- meu perfil
  me: () => chamar<Usuario>('GET', '/api/me'),
  atualizarPerfil: (dados: AtualizarPerfil) => chamar<Usuario>('PUT', '/api/me', dados),
  alterarSenha: (senhaAtual: string, novaSenha: string) =>
    chamar<Mensagem>('PUT', '/api/me/senha', { senhaAtual, novaSenha }),
  definirFotoPerfil: async (uri: string) =>
    chamar<Usuario>('PUT', '/api/me/foto', undefined, await bytesDaFoto(uri)),
  removerFotoPerfil: () => chamar<Usuario>('DELETE', '/api/me/foto'),
  estatisticas: () => chamar<Estatisticas>('GET', '/api/me/estatisticas'),

  // ---- publicações
  listar(filtro: Filtro, pagina: number, tamanho: number) {
    let url = `/api/publicacoes?pagina=${pagina}&tamanho=${tamanho}`;
    if (filtro.tipo) url += `&tipo=${filtro.tipo}`;
    if (filtro.categoria) url += `&categoria=${paraUrl(filtro.categoria)}`;
    if (filtro.subcategoria) url += `&subcategoria=${paraUrl(filtro.subcategoria)}`;
    if (filtro.busca?.trim()) url += `&q=${paraUrl(filtro.busca)}`;
    if (filtro.somenteAbertos) url += '&somenteAbertos=true';
    if (filtro.minhas) url += '&minhas=true';
    return chamar<Pagina<Publicacao>>('GET', url);
  },
  criar: (dados: NovaPublicacao) => chamar<Publicacao>('POST', '/api/publicacoes', dados),
  enviarFoto: async (id: number, uri: string) =>
    chamar<Publicacao>('PUT', `/api/publicacoes/${id}/foto`, undefined, await bytesDaFoto(uri)),
  marcarDevolvido: (id: number) => chamar<Publicacao>('PATCH', `/api/publicacoes/${id}/devolvido`),
  excluir: (id: number) => chamar<void>('DELETE', `/api/publicacoes/${id}`),

  // ---- comentários
  comentarios: (id: number) => chamar<Comentario[]>('GET', `/api/publicacoes/${id}/comentarios`),
  comentar: (id: number, texto: string) =>
    chamar<Comentario>('POST', `/api/publicacoes/${id}/comentarios`, { texto }),

  // ---- conversas (chat entre quem perdeu e quem achou)
  conversas: () => chamar<Conversa[]>('GET', '/api/conversas'),
  /** Cria a conversa sobre uma publicação (ou devolve a que já existe). `texto` é opcional: vira a 1ª mensagem. */
  iniciarConversa: (publicacaoId: number, texto?: string) =>
    chamar<Conversa>('POST', '/api/conversas', texto ? { publicacaoId, texto } : { publicacaoId }),
  conversa: (id: number) => chamar<Conversa>('GET', `/api/conversas/${id}`),
  /** `depois` = id da última mensagem que já temos (o servidor devolve só as mais novas). Marca como lidas. */
  mensagens: (id: number, depois?: number) =>
    chamar<ChatMensagem[]>('GET', `/api/conversas/${id}/mensagens${depois ? `?depois=${depois}` : ''}`),
  enviarMensagem: (id: number, texto: string) =>
    chamar<ChatMensagem>('POST', `/api/conversas/${id}/mensagens`, { texto }),
  naoLidas: () => chamar<NaoLidas>('GET', '/api/conversas/nao-lidas'),
};
