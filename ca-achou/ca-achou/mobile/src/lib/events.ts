/**
 * AVISO ENTRE TELAS — "o feed precisa recarregar".
 *
 * Quando você publica, exclui, devolve um item ou troca a foto de perfil, o Feed
 * (outra tela) precisa buscar a lista de novo. Em vez de passar isso de tela em tela,
 * o Feed "se inscreve" aqui e quem mudou algo chama `atualizarFeed()`.
 */
const inscritos = new Set<() => void>();

/** O Feed chama isto para ser avisado. Devolve uma função para cancelar a inscrição. */
export function aoMudarFeed(funcao: () => void) {
  inscritos.add(funcao);
  return () => {
    inscritos.delete(funcao);
  };
}

/** Qualquer tela chama isto depois de mudar algo que aparece no feed. */
export function atualizarFeed() {
  inscritos.forEach((funcao) => funcao());
}

// ---------------------------------------------------------------- chat

const inscritosDoChat = new Set<() => void>();

/** As listas do chat (conversas, selo de não lidas) se inscrevem aqui. Devolve a função de cancelar. */
export function aoMudarChat(funcao: () => void) {
  inscritosDoChat.add(funcao);
  return () => {
    inscritosDoChat.delete(funcao);
  };
}

/** Chame depois de ler ou enviar mensagens: as listas e o selo buscam os números de novo. */
export function atualizarChat() {
  inscritosDoChat.forEach((funcao) => funcao());
}
