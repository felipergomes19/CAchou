/**
 * PERFIL — seus dados, suas estatísticas e o formulário de edição.
 * (As estatísticas e a edição ficam em components/perfil/.)
 */
import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Colunas } from '@/components/Colunas';
import { EditarPerfil } from '@/components/perfil/EditarPerfil';
import { Estatisticas } from '@/components/perfil/Estatisticas';
import { Txt } from '@/components/Txt';
import { data } from '@/lib/fmt';
import { useAuth } from '@/state/Auth';

export default function Perfil() {
  const { usuario } = useAuth();
  if (!usuario) return null;

  const turno = usuario.turnoRotulo ? `Turno ${usuario.turnoRotulo}` : 'Turno não informado';

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Colunas
          esquerda={
            <>
              <View style={estilos.topo}>
                <Avatar nome={usuario.nomeCompleto} fotoUrl={usuario.fotoUrl} tamanho={84} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt v="titleXl" style={{ fontSize: 24 }}>{usuario.nomeCompleto}</Txt>
                  <Txt v="muted">{usuario.turma} · {turno} · RM {usuario.rm}</Txt>
                  <Txt v="smallMuted">Membro desde {data(usuario.criadoEm)}</Txt>
                </View>
              </View>
              <Estatisticas />
            </>
          }
          direita={<EditarPerfil usuario={usuario} />}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  topo: { flexDirection: 'row', alignItems: 'center', gap: 16 },
});
