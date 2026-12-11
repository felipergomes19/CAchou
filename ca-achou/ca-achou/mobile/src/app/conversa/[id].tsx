/**
 * CONVERSA (tela cheia) — usada no celular. Em telas grandes a conversa abre dentro da aba Mensagens,
 * ao lado da lista, então esta tela só redireciona para lá.
 */
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { PainelConversa } from '@/components/chat/PainelConversa';
import { useLayout } from '@/hooks/useLayout';

/** Volta para a tela anterior; se não houver (abriu direto pelo endereço), vai para as mensagens. */
function voltar() {
  if (router.canGoBack()) router.back();
  else router.replace('/mensagens');
}

export default function TelaConversa() {
  const { id, sugestao } = useLocalSearchParams<{ id: string; sugestao?: string }>();
  const { grande } = useLayout();
  const numero = Number(id);

  if (!numero) return <Redirect href="/mensagens" />;
  if (grande) return <Redirect href={{ pathname: '/mensagens', params: sugestao ? { id: String(numero), sugestao } : { id: String(numero) } }} />;

  return <PainelConversa key={`${numero}-${sugestao ?? ''}`} id={numero} sugestao={sugestao} aoVoltar={voltar} />;
}
