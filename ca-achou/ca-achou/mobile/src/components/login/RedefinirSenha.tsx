/** RedefinirSenha — RM + código recebido por e-mail + nova senha. */
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { api } from '@/lib/api';
import { soDigitos } from '@/lib/fmt';
import { useToast } from '@/state/Toast';
import { Button } from '../Button';
import { Field } from '../Field';
import { Txt } from '../Txt';
import { LinkVoltar } from './LinkVoltar';
import type { PropsDaTela } from './tipos';

export function RedefinirSenha({ rm, setRm, ocupado, executar, mostrarErro, irPara }: PropsDaTela & {
  rm: string;
  setRm: (valor: string) => void;
}) {
  const { toast } = useToast();
  const [codigo, setCodigo] = useState('');
  const [nova, setNova] = useState('');
  const [confirmacao, setConfirmacao] = useState('');

  function enviar() {
    if (!rm.trim() || !/^\d{6}$/.test(codigo)) return mostrarErro('Informe seu RM e o código de 6 dígitos.');
    if (nova.length < 6) return mostrarErro('A nova senha deve ter pelo menos 6 caracteres.');
    if (nova !== confirmacao) return mostrarErro('As senhas não coincidem.');

    executar(async () => {
      const resposta = await api.redefinirSenha(rm.trim(), codigo, nova);
      toast(resposta.mensagem);
      irPara('login');
    });
  }

  return (
    <View style={{ gap: 12 }}>
      <Txt v="muted">Digite o código enviado ao seu e-mail (vale por 15 minutos) e escolha uma nova senha.</Txt>
      <Field rotulo="RM" value={rm} onChangeText={(v) => setRm(soDigitos(v, 8))} keyboardType="number-pad" placeholder="Seu RM" />
      <Field
        rotulo="Código" value={codigo} onChangeText={(v) => setCodigo(soDigitos(v, 6))} keyboardType="number-pad"
        placeholder="Código de 6 dígitos"
      />
      <Field rotulo="Nova senha" value={nova} onChangeText={setNova} secureTextEntry placeholder="Mínimo de 6 caracteres" autoCapitalize="none" />
      <Field rotulo="Confirmar nova senha" value={confirmacao} onChangeText={setConfirmacao} secureTextEntry placeholder="Repita a nova senha" autoCapitalize="none" />
      <Button titulo="Redefinir senha" icone="lock" onPress={enviar} ocupado={ocupado} />
      <Pressable onPress={() => irPara('esqueci')}>
        <Txt v="link">Não recebi o código</Txt>
      </Pressable>
      <LinkVoltar onPress={() => irPara('login')} />
    </View>
  );
}
