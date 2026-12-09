/**
 * DadosEscolares — as três escolhas "Curso", "Ano" e "Turno".
 *
 * Aparece em dois lugares com exatamente o mesmo visual: no cadastro (login) e na edição do perfil.
 * A tela que usa guarda os valores e este componente só mostra e avisa quando mudam.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ANOS, TURNOS, type Turno } from '@/lib/types';
import { Chip } from './Chips';
import { Field } from './Field';
import { Txt } from './Txt';

export function DadosEscolares({ cursos, curso, setCurso, ano, setAno, turno, setTurno }: {
  cursos: string[];                    // lista vinda do servidor (/api/cursos)
  curso: string;
  setCurso: (valor: string) => void;
  ano: number | null;
  setAno: (valor: number) => void;
  turno: Turno | null;
  setTurno: (valor: Turno) => void;
}) {
  // Se o curso atual não estiver na lista do servidor (conta antiga), mostramos ele também.
  const opcoesDeCurso = curso && !cursos.includes(curso) ? [curso, ...cursos] : cursos;

  return (
    <>
      <View style={estilos.grupo}>
        <Txt v="label">Curso</Txt>
        {cursos.length > 0 ? (
          <View style={estilos.linha}>
            {opcoesDeCurso.map((nome) => (
              <Chip key={nome} rotulo={nome} ativo={curso === nome} onPress={() => setCurso(nome)} />
            ))}
          </View>
        ) : (
          // se a lista não carregou (sem internet), deixa digitar o curso
          <Field value={curso} onChangeText={setCurso} placeholder="Digite seu curso" />
        )}
      </View>

      <View style={estilos.grupo}>
        <Txt v="label">Ano</Txt>
        <View style={estilos.linha}>
          {ANOS.map((numero) => (
            <Chip key={numero} rotulo={`${numero}º ano`} ativo={ano === numero} onPress={() => setAno(numero)} />
          ))}
        </View>
      </View>

      <View style={estilos.grupo}>
        <Txt v="label">Turno</Txt>
        <View style={estilos.linha}>
          {TURNOS.map((t) => (
            <Chip key={t.codigo} rotulo={t.rotulo} ativo={turno === t.codigo} onPress={() => setTurno(t.codigo)} />
          ))}
        </View>
      </View>
    </>
  );
}

const estilos = StyleSheet.create({
  grupo: { gap: 6 },
  linha: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
