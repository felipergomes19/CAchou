/** FORMATAÇÃO E VALIDAÇÕES SIMPLES (datas, e-mail, só dígitos). */

/** "há 5 min", "há 3 h", "há 2 d"... */
export function ago(iso?: string | null): string {
  if (!iso) return '';
  const minutos = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutos < 1) return 'agora mesmo';
  if (minutos < 60) return `há ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `há ${horas} h`;
  return `há ${Math.floor(horas / 24)} d`;
}

/** "07/12/2026" */
export function data(iso?: string | null): string {
  if (!iso) return 'recente';
  const d = new Date(iso);
  const doisDigitos = (n: number) => String(n).padStart(2, '0');
  return `${doisDigitos(d.getDate())}/${doisDigitos(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** Confere se parece um e-mail (algo@algo.algo). */
export const EMAIL_OK = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Deixa só os números do texto, com no máximo `max` dígitos (usado no RM e no código). */
export const soDigitos = (texto: string, max: number) => texto.replace(/\D/g, '').slice(0, max);

/** Horário de uma mensagem: "14:32" se for de hoje, senão "07/12 14:32". */
export function horaMensagem(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  const doisDigitos = (n: number) => String(n).padStart(2, '0');
  const hora = `${doisDigitos(d.getHours())}:${doisDigitos(d.getMinutes())}`;
  const hoje = new Date();
  const ehHoje = d.getDate() === hoje.getDate() && d.getMonth() === hoje.getMonth() && d.getFullYear() === hoje.getFullYear();
  return ehHoje ? hora : `${doisDigitos(d.getDate())}/${doisDigitos(d.getMonth() + 1)} ${hora}`;
}
