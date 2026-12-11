/**
 * TIPOS — o "formato" dos dados que a API (backend Spring Boot) envia e recebe.
 *
 * Cada interface aqui é o espelho de um DTO do backend (backend/.../dto/Dtos.java)
 * e também do cliente desktop (client/.../api/Dtos.java). Se o backend mudar
 * um campo, é aqui que se atualiza.
 */

/** PERDI = "perdi um item"; ACHEI = "achei um item". */
export type Tipo = 'PERDI' | 'ACHEI';

/** Turno do aluno. O código (MANHA...) é o que viaja na API; o rótulo é só para mostrar na tela. */
export type Turno = 'MANHA' | 'TARDE' | 'NOITE';

export const TURNOS: { codigo: Turno; rotulo: string }[] = [
  { codigo: 'MANHA', rotulo: 'Manhã' },
  { codigo: 'TARDE', rotulo: 'Tarde' },
  { codigo: 'NOITE', rotulo: 'Noite' },
];

/** Anos que o aluno pode cursar (o backend aceita de 1 a 3). */
export const ANOS = [1, 2, 3];

// ---------------------------------------------------------------- pessoas

/** O próprio usuário logado (tem RM e e-mail; esses dados nunca vão para outros usuários). */
export interface Usuario {
  id: number;
  rm: string;
  nome: string;
  sobrenome: string;
  nomeCompleto: string;
  email: string;
  curso: string;
  ano: number;
  turma: string;
  /** Nulos em contas antigas, criadas antes de existir o campo "turno". */
  turno: Turno | null;
  turnoRotulo: string | null;
  fotoUrl: string | null;
  criadoEm: string;
}

/** Quem escreveu uma publicação ou comentário (dados públicos, sem RM nem e-mail). */
export interface Autor {
  id: number;
  nome: string;
  sobrenome: string;
  nomeCompleto: string;
  turma: string;
  fotoUrl: string | null;
}

/** Resposta de login e de cadastro. */
export interface AuthResponse {
  token: string;
  usuario: Usuario;
}

// ---------------------------------------------------------------- publicações

export interface Publicacao {
  id: number;
  tipo: Tipo;
  titulo: string;
  descricao: string | null;
  categoria: string;
  categoriaRotulo: string;
  subcategoria: string | null;
  local: string;
  autor: Autor;
  criadoEm: string;
  devolvido: boolean;
  fotoUrl: string | null;
  comentarios: number;
  /** true quando a publicação é do usuário logado (libera "Excluir" e "Devolvido"). */
  minha: boolean;
}

export interface Comentario {
  id: number;
  autor: Autor;
  texto: string;
  criadoEm: string;
  meu: boolean;
}

/** O backend entrega listas em páginas. `pagina` começa em 0. */
export interface Pagina<T> {
  itens: T[];
  pagina: number;
  totalPaginas: number;
  total: number;
}

export interface Categoria {
  codigo: string;
  rotulo: string;
  subcategorias: string[];
}

// ---------------------------------------------------------------- conversas (chat)

/** A publicação sobre a qual a conversa acontece (versão resumida). */
export interface PublicacaoResumo {
  id: number;
  tipo: Tipo;
  titulo: string;
  fotoUrl: string | null;
  devolvido: boolean;
  /** true quando o anúncio é do usuário logado. */
  minha: boolean;
}

/** Uma conversa entre duas pessoas sobre um item perdido/achado. */
export interface Conversa {
  id: number;
  publicacao: PublicacaoResumo;
  /** A OUTRA pessoa da conversa (nunca o próprio usuário). */
  outro: Autor;
  /** Prévia da última mensagem (até 120 caracteres) ou null se ainda não há mensagens. */
  ultimaMensagem: string | null;
  ultimaMinha: boolean;
  atualizadoEm: string;
  /** Mensagens do outro que o usuário ainda não leu. */
  naoLidas: number;
}

export interface ChatMensagem {
  id: number;
  autorId: number;
  texto: string;
  criadoEm: string;
  minha: boolean;
}

export interface NaoLidas {
  total: number;
}

export interface Estatisticas {
  publicacoes: number;
  perdidos: number;
  achados: number;
  devolvidos: number;
  comentarios: number;
}

export interface Mensagem {
  mensagem: string;
}

// ---------------------------------------------------------------- o que o app ENVIA

export interface Cadastro {
  nome: string;
  sobrenome: string;
  rm: string;
  email: string;
  curso: string;
  ano: number;
  turno: Turno;
  senha: string;
}

export interface AtualizarPerfil {
  nome: string;
  sobrenome: string;
  email: string;
  curso: string;
  ano: number;
  turno: Turno;
}

export interface NovaPublicacao {
  tipo: Tipo;
  titulo: string;
  descricao: string;
  categoria: string;
  subcategoria: string;
  local: string;
}

/** Filtros da listagem de publicações. Tudo é opcional. */
export interface Filtro {
  tipo?: Tipo | null;
  categoria?: string | null;
  subcategoria?: string | null;
  busca?: string;
  somenteAbertos?: boolean;
  /** true = só as publicações do próprio usuário (usado no histórico). */
  minhas?: boolean;
}
