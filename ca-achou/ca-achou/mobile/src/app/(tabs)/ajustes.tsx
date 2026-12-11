/**
 * AJUSTES — conta e foto, tema, senha e histórico de publicações.
 * Cada bloco é um componente em components/ajustes/.
 */
import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Colunas } from '@/components/Colunas';
import { CaixaConta } from '@/components/ajustes/CaixaConta';
import { CaixaHistorico } from '@/components/ajustes/CaixaHistorico';
import { CaixaSenha } from '@/components/ajustes/CaixaSenha';
import { CaixaTema } from '@/components/ajustes/CaixaTema';
import { Txt } from '@/components/Txt';
import { useAuth } from '@/state/Auth';

export default function Ajustes() {
  const { usuario } = useAuth();
  if (!usuario) return null;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Txt v="title">Configurações</Txt>
        <Colunas
          esquerda={
            <>
              <CaixaConta usuario={usuario} />
              <CaixaTema />
              <CaixaSenha />
            </>
          }
          direita={<CaixaHistorico />}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
