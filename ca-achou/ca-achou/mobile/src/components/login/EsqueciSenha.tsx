/** EsqueciSenha — pede o RM e o servidor envia um código de 6 dígitos para o e-mail cadastrado. */
import React from 'react';
import { View } from 'react-native';
import { api } from '@/lib/api';
import { soDigitos } from '@/lib/fmt';
import { useToast } from '@/state/Toast';
import { Button } from '../Button';
import { Field } from '../Field';
import { Txt } from '../Txt';
import { LinkVoltar } from './LinkVoltar';
import type { PropsDaTela } from './tipos';

export function EsqueciSenha({ rm, setRm, ocupado, executar, mostrarErro, irPara }: PropsDaTela & {
  rm: string;
  setRm: (valor: string) => void;
}) {
  const { toast } = useToast();

  function enviarCodigo() {
    if (!rm.trim()) return mostrarErro('Informe seu RM.');
    executar(async () => {
      const resposta = await api.esqueciSenha(rm.trim());
      toast(resposta.mensagem); // o servidor responde sempre a mesma frase (não revela se o RM existe)
      irPara('redefinir');
    });
  }

  return (
    <View style={{ gap: 14 }}>
      <Txt v="muted">Informe seu RM. Enviaremos um código de 6 dígitos para o e-mail que você cadastrou.</Txt>
      <Field
        rotulo="RM" value={rm} onChangeText={(v) => setRm(soDigitos(v, 8))} keyboardType="number-pad"
        placeholder="Seu RM" onSubmitEditing={enviarCodigo}
      />
      <Button titulo="Enviar código" icone="mail" onPress={enviarCodigo} ocupado={ocupado} />
      <Button titulo="Já tenho um código" tipo="ghost" onPress={() => irPara('redefinir')} />
      <LinkVoltar onPress={() => irPara('login')} />
    </View>
  );
}
