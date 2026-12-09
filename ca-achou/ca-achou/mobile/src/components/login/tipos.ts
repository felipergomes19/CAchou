/** Tipos compartilhados pelas 4 telas de autenticação (Entrar, Cadastrar, Esqueci, Redefinir). */

/** As quatro "páginas" da tela de login. */
export type Tela = 'login' | 'cadastro' | 'esqueci' | 'redefinir';

/** O que a tela de login (login.tsx) entrega para cada formulário. */
export interface PropsDaTela {
  /** true enquanto uma chamada ao servidor está em andamento (os botões mostram "rodando"). */
  ocupado: boolean;
  /** Roda uma ação assíncrona controlando `ocupado` e mostrando o erro, se houver. */
  executar: (acao: () => Promise<void>) => void;
  /** Mostra uma mensagem de erro em vermelho no cartão. */
  mostrarErro: (mensagem: string) => void;
  /** Troca de "página" (ex.: de Entrar para Esqueci minha senha). */
  irPara: (tela: Tela) => void;
}
