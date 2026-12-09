/**
 * Cadastrar — formulário "Criar conta".
 * As regras de validação são as mesmas do backend (CadastroRequest), para avisar antes de enviar.
 */
import React, { useState } from 'react';
import { View } from 'react-native';
import { api } from '@/lib/api';
import { EMAIL_OK, soDigitos } from '@/lib/fmt';
import type { Turno } from '@/lib/types';
import { useAuth } from '@/state/Auth';
import { Button } from '../Button';
import { DadosEscolares } from '../DadosEscolares';
import { Field } from '../Field';
import { Txt } from '../Txt';
import type { PropsDaTela } from './tipos';

export function Cadastrar({ cursos, ocupado, executar, mostrarErro }: PropsDaTela & { cursos: string[] }) {
  const { entrar } = useAuth();

  const [nome, setNome] = useState('');
  const [sobrenome, setSobrenome] = useState('');
  const [rm, setRm] = useState('');
  const [email, setEmail] = useState('');
  const [curso, setCurso] = useState('');
  const [ano, setAno] = useState<number | null>(null);
  const [turno, setTurno] = useState<Turno | null>(null);
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');

  function enviar() {
    // confere os campos, um por vez, e mostra o primeiro problema
    if (!nome.trim()) return mostrarErro('Informe seu nome.');
    if (!sobrenome.trim()) return mostrarErro('Informe seu sobrenome.');
    if (!/^\d{4,8}$/.test(rm)) return mostrarErro('O RM deve ter de 4 a 8 dígitos.');
    if (!curso.trim()) return mostrarErro('Selecione seu curso.');
    if (ano === null) return mostrarErro('Selecione o ano que você cursa.');
    if (turno === null) return mostrarErro('Selecione seu turno.');
    if (!EMAIL_OK.test(email.trim())) return mostrarErro('Informe um e-mail válido.');
    if (senha.length < 6) return mostrarErro('A senha deve ter pelo menos 6 caracteres.');
    if (senha !== confirmacao) return mostrarErro('As senhas não coincidem.');

    executar(async () =>
      entrar(
        await api.cadastrar({
          nome: nome.trim(), sobrenome: sobrenome.trim(), rm, email: email.trim(),
          curso: curso.trim(), ano, turno, senha,
        }),
      ),
    );
  }

  return (
    <View style={{ gap: 12 }}>
      <Field rotulo="Nome" value={nome} onChangeText={(v) => setNome(v.slice(0, 40))} placeholder="Ex.: Ana" autoCapitalize="words" />
      <Field rotulo="Sobrenome" value={sobrenome} onChangeText={(v) => setSobrenome(v.slice(0, 60))} placeholder="Ex.: Souza" autoCapitalize="words" />
      <Field
        rotulo="RM" value={rm} onChangeText={(v) => setRm(soDigitos(v, 8))} keyboardType="number-pad"
        placeholder="Número de RM (o mesmo do NSA)"
      />

      <DadosEscolares cursos={cursos} curso={curso} setCurso={setCurso} ano={ano} setAno={setAno} turno={turno} setTurno={setTurno} />

      <Field
        rotulo="E-mail (para recuperação de senha)" value={email} onChangeText={(v) => setEmail(v.slice(0, 120))}
        placeholder="seu.email@exemplo.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
      />
      <Txt v="smallMuted">O e-mail é usado somente para recuperar sua senha. O login é feito com o RM.</Txt>

      <Field rotulo="Senha" value={senha} onChangeText={setSenha} secureTextEntry placeholder="Mínimo de 6 caracteres" autoCapitalize="none" />
      <Field rotulo="Confirmar senha" value={confirmacao} onChangeText={setConfirmacao} secureTextEntry placeholder="Repita a senha" autoCapitalize="none" />

      <Button titulo="Criar conta" onPress={enviar} ocupado={ocupado} />
    </View>
  );
}
