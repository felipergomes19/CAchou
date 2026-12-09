/** Entrar — formulário de login (RM + senha). */
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { api } from '@/lib/api';
import { soDigitos } from '@/lib/fmt';
import { useAuth } from '@/state/Auth';
import { Button } from '../Button';
import { Field } from '../Field';
import { Txt } from '../Txt';
import type { PropsDaTela } from './tipos';

export function Entrar({ rm, setRm, ocupado, executar, mostrarErro, irPara }: PropsDaTela & {
  rm: string;
  setRm: (valor: string) => void;
}) {
  const { entrar } = useAuth();
  const [senha, setSenha] = useState('');

  function enviar() {
    if (!rm.trim() || !senha) return mostrarErro('Informe seu RM e sua senha.');
    // pede o login ao servidor; se der certo, `entrar` guarda o token e o app abre o feed
    executar(async () => entrar(await api.login(rm.trim(), senha)));
  }

  return (
    <View style={{ gap: 14 }}>
      <Field
        rotulo="RM" value={rm} onChangeText={(v) => setRm(soDigitos(v, 8))} keyboardType="number-pad"
        placeholder="Seu RM da Etec (pode ser consultado pelo NSA)"
      />
      <Field
        rotulo="Senha" value={senha} onChangeText={setSenha} secureTextEntry placeholder="Sua senha"
        autoCapitalize="none" onSubmitEditing={enviar} returnKeyType="go"
      />
      <Button titulo="Entrar" onPress={enviar} ocupado={ocupado} />
      <Pressable onPress={() => irPara('esqueci')}>
        <Txt v="link">Esqueci minha senha</Txt>
      </Pressable>
    </View>
  );
}
