/**
 * EditarPerfil — formulário para mudar nome, sobrenome, curso, ano, turno e e-mail.
 * O RM não muda. Contas antigas (sem turno ou com 4º ano) começam com o campo vazio e a pessoa precisa escolher.
 */
import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { atualizarFeed } from '@/lib/events';
import { EMAIL_OK } from '@/lib/fmt';
import { ANOS, TURNOS, type Turno, type Usuario } from '@/lib/types';
import { useAuth } from '@/state/Auth';
import { useToast } from '@/state/Toast';
import { Box } from '../Box';
import { Button } from '../Button';
import { DadosEscolares } from '../DadosEscolares';
import { Field } from '../Field';

export function EditarPerfil({ usuario }: { usuario: Usuario }) {
  const { setUsuario } = useAuth();
  const { toast, erro } = useToast();

  const [cursos, setCursos] = useState<string[]>([]);
  const [nome, setNome] = useState(usuario.nome);
  const [sobrenome, setSobrenome] = useState(usuario.sobrenome);
  const [email, setEmail] = useState(usuario.email);
  const [curso, setCurso] = useState(usuario.curso);
  // Contas antigas (4º ano ou turno que não existe mais) começam sem seleção: a pessoa escolhe de novo.
  const [ano, setAno] = useState<number | null>(ANOS.includes(usuario.ano) ? usuario.ano : null);
  const [turno, setTurno] = useState<Turno | null>(TURNOS.some((t) => t.codigo === usuario.turno) ? usuario.turno : null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    api.cursos().then(setCursos).catch(() => undefined);
  }, []);

  async function salvar() {
    if (!nome.trim() || !sobrenome.trim() || !curso.trim() || !EMAIL_OK.test(email.trim()) || ano === null || turno === null) {
      return toast('Confira nome, sobrenome, e-mail, curso, ano e turno.');
    }

    setSalvando(true);
    try {
      const atualizado = await api.atualizarPerfil({
        nome: nome.trim(), sobrenome: sobrenome.trim(), email: email.trim(), curso: curso.trim(), ano, turno,
      });
      setUsuario(atualizado);
      atualizarFeed(); // o nome/turma aparece nas publicações
      toast('Perfil atualizado.');
    } catch (e) {
      erro(e);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Box titulo="Editar perfil" subtitulo="Mantenha seus dados atualizados. O RM não pode ser alterado.">
      <Field rotulo="Nome" value={nome} onChangeText={(v) => setNome(v.slice(0, 40))} autoCapitalize="words" />
      <Field rotulo="Sobrenome" value={sobrenome} onChangeText={(v) => setSobrenome(v.slice(0, 60))} autoCapitalize="words" />

      <DadosEscolares cursos={cursos} curso={curso} setCurso={setCurso} ano={ano} setAno={setAno} turno={turno} setTurno={setTurno} />

      <Field
        rotulo="E-mail (recuperação de senha)" value={email} onChangeText={(v) => setEmail(v.slice(0, 120))}
        keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
      />
      <Button titulo="Salvar alterações" onPress={salvar} ocupado={salvando} />
    </Box>
  );
}
