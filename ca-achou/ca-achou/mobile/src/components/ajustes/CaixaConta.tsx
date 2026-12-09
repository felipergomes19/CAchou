/** CaixaConta — foto de perfil (trocar/remover) e botão "Sair da conta". */
import React, { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { api } from '@/lib/api';
import { atualizarFeed } from '@/lib/events';
import { escolherFoto } from '@/lib/images';
import type { Usuario } from '@/lib/types';
import { useAuth } from '@/state/Auth';
import { useToast } from '@/state/Toast';
import { Avatar } from '../Avatar';
import { Box } from '../Box';
import { Button } from '../Button';
import { Txt } from '../Txt';

export function CaixaConta({ usuario }: { usuario: Usuario }) {
  const { setUsuario, sair } = useAuth();
  const { toast, erro } = useToast();
  const [trocando, setTrocando] = useState(false);

  async function trocarFoto() {
    const foto = await escolherFoto({ quadrado: true, maxLado: 512 }); // foto de perfil: 512 px, quadrada
    if (!foto) return;

    setTrocando(true);
    try {
      setUsuario(await api.definirFotoPerfil(foto.uri));
      atualizarFeed(); // sua foto aparece nas publicações
      toast('Foto de perfil atualizada!');
    } catch (e) {
      erro(e);
    } finally {
      setTrocando(false);
    }
  }

  async function removerFoto() {
    try {
      setUsuario(await api.removerFotoPerfil());
      atualizarFeed();
      toast('Foto removida.');
    } catch (e) {
      erro(e);
    }
  }

  function confirmarSaida() {
    Alert.alert('Sair da conta', 'Deseja sair do CAchou?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => { sair(); } },
    ]);
  }

  return (
    <Box titulo="Conta">
      <View style={estilos.topo}>
        <Avatar nome={usuario.nomeCompleto} fotoUrl={usuario.fotoUrl} tamanho={78} />
        <View style={{ flex: 1, gap: 4 }}>
          <Txt v="title" style={{ fontSize: 19 }}>{usuario.nomeCompleto}</Txt>
          <Txt v="muted">{usuario.turma} · RM {usuario.rm}</Txt>
        </View>
      </View>

      <View style={estilos.botoes}>
        <Button
          titulo={usuario.fotoUrl ? 'Trocar foto' : 'Escolher foto de perfil'} icone="camera" pequeno
          ocupado={trocando} onPress={trocarFoto}
        />
        {usuario.fotoUrl && <Button titulo="Remover foto" icone="trash-2" tipo="ghost" pequeno onPress={removerFoto} />}
      </View>
      <Txt v="smallMuted">JPG, PNG ou WebP · será recortada em formato quadrado</Txt>

      <Button titulo="Sair da conta" tipo="danger" icone="log-out" onPress={confirmarSaida} />
    </Box>
  );
}

const estilos = StyleSheet.create({
  topo: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  botoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
