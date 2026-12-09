/**
 * Servidor — o endereço da API, no rodapé do login.
 *
 * No celular não existe "localhost" do seu computador, então aqui dá para apontar o app
 * para o computador da rede (ex.: http://192.168.0.10:8080) ou para a nuvem (https://...onrender.com).
 */
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { apiBase, definirApiBase } from '@/lib/config';
import { useToast } from '@/state/Toast';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from '../Button';
import { Field } from '../Field';
import { Icon } from '../Icon';
import { Txt } from '../Txt';

export function Servidor() {
  const { c } = useTheme();
  const { toast } = useToast();
  const [aberto, setAberto] = useState(false);
  const [url, setUrl] = useState(apiBase());

  async function salvar() {
    const novo = await definirApiBase(url);
    setUrl(novo);
    toast('Servidor atualizado.');
  }

  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 16, gap: 10 }}>
      <Pressable
        onPress={() => setAberto((valor) => !valor)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center' }}>
        <Icon name="server" size={13} color={c.mute} />
        <Txt v="smallMuted">Servidor: {apiBase()}</Txt>
      </Pressable>

      {aberto && (
        <View style={{ gap: 10 }}>
          <Field
            value={url} onChangeText={setUrl} autoCapitalize="none" autoCorrect={false} keyboardType="url"
            placeholder="https://seu-servico.onrender.com"
          />
          <Button titulo="Salvar endereço" tipo="ghost" pequeno onPress={salvar} />
        </View>
      )}
    </View>
  );
}
