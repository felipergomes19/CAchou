/** CaixaSenha — troca a senha (o backend pede a senha atual e uma nova de 6 a 72 caracteres). */
import React, { useState } from 'react';
import { api } from '@/lib/api';
import { useToast } from '@/state/Toast';
import { Box } from '../Box';
import { Button } from '../Button';
import { Field } from '../Field';

export function CaixaSenha() {
  const { toast, erro } = useToast();
  const [atual, setAtual] = useState('');
  const [nova, setNova] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function alterar() {
    if (!atual || nova.length < 6) return toast('Informe a senha atual e uma nova senha de pelo menos 6 caracteres.');
    if (nova !== confirmacao) return toast('As senhas não coincidem.');

    setSalvando(true);
    try {
      const resposta = await api.alterarSenha(atual, nova);
      setAtual('');
      setNova('');
      setConfirmacao('');
      toast(resposta.mensagem);
    } catch (e) {
      erro(e);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Box titulo="Segurança" subtitulo="Altere a senha de acesso. O login continua sendo feito com seu RM.">
      <Field rotulo="Senha atual" value={atual} onChangeText={setAtual} secureTextEntry autoCapitalize="none" placeholder="Senha atual" />
      <Field rotulo="Nova senha" value={nova} onChangeText={setNova} secureTextEntry autoCapitalize="none" placeholder="Nova senha (mínimo 6 caracteres)" />
      <Field rotulo="Confirmar nova senha" value={confirmacao} onChangeText={setConfirmacao} secureTextEntry autoCapitalize="none" placeholder="Repita a nova senha" />
      <Button titulo="Alterar senha" icone="lock" tipo="ghost" ocupado={salvando} onPress={alterar} />
    </Box>
  );
}
