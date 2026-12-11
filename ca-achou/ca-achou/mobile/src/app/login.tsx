/**
 * TELA DE LOGIN — a primeira tela de quem não está logado.
 *
 * Ela tem 4 "páginas" no mesmo cartão (veja components/login/):
 *   Entrar → Cadastrar → EsqueciSenha → RedefinirSenha
 * Esta tela só decide qual mostrar, controla o "ocupado" e o texto de erro.
 * No tamanho largo (navegador no computador) a tela se divide em duas colunas: a marca à esquerda e o formulário à direita.
 */
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Cadastrar } from '@/components/login/Cadastrar';
import { Entrar } from '@/components/login/Entrar';
import { EsqueciSenha } from '@/components/login/EsqueciSenha';
import { RedefinirSenha } from '@/components/login/RedefinirSenha';
import { Servidor } from '@/components/login/Servidor';
import type { PropsDaTela, Tela } from '@/components/login/tipos';
import { Logo } from '@/components/Logo';
import { Txt } from '@/components/Txt';
import { useLayout } from '@/hooks/useLayout';
import { api } from '@/lib/api';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';

const TITULOS: Record<Tela, string> = {
  login: 'Entrar no CAchou?',
  cadastro: 'Criar conta no CAchou?',
  esqueci: 'Recuperar senha',
  redefinir: 'Nova senha',
};

export default function Login() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { largo } = useLayout();

  const [tela, setTela] = useState<Tela>('login');
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [cursos, setCursos] = useState<string[]>([]);
  const [rm, setRm] = useState(''); // o RM digitado passa de uma página para a outra

  // a lista de cursos vem do servidor (usada no cadastro)
  useEffect(() => {
    api.cursos().then(setCursos).catch(() => undefined);
  }, []);

  function irPara(nova: Tela) {
    setErro('');
    setTela(nova);
  }

  /** Roda uma chamada ao servidor: mostra "rodando" e, se falhar, escreve o erro no cartão. */
  async function executar(acao: () => Promise<void>) {
    setErro('');
    setOcupado(true);
    try {
      await acao();
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Algo deu errado. Tente novamente.');
    } finally {
      setOcupado(false);
    }
  }

  // o que todos os formulários recebem
  const comum: PropsDaTela = { ocupado, executar, mostrarErro: setErro, irPara };

  // o cartão branco com o formulário (e, embaixo, o endereço do servidor)
  const formulario = (
    <View style={estilos.colunaDoFormulario}>
      <View style={[estilos.cartao, { backgroundColor: c.card, borderColor: c.line }, largo && estilos.cartaoLargo]}>
        <Txt style={{ fontFamily: FONTS.brand, fontSize: 24, color: c.red }}>{TITULOS[tela]}</Txt>

        {/* abas "Entrar | Criar conta" (só nas duas primeiras páginas) */}
        {(tela === 'login' || tela === 'cadastro') && (
          <View style={[estilos.abas, { backgroundColor: c.chip }]}>
            {(['login', 'cadastro'] as const).map((aba) => (
              <Pressable key={aba} onPress={() => irPara(aba)} style={[estilos.aba, tela === aba && { backgroundColor: c.card }]}>
                <Txt style={{ fontFamily: FONTS.extra, color: tela === aba ? c.ink : c.mute }}>
                  {aba === 'login' ? 'Entrar' : 'Criar conta'}
                </Txt>
              </Pressable>
            ))}
          </View>
        )}

        {tela === 'login' && <Entrar {...comum} rm={rm} setRm={setRm} />}
        {tela === 'cadastro' && <Cadastrar {...comum} cursos={cursos} />}
        {tela === 'esqueci' && <EsqueciSenha {...comum} rm={rm} setRm={setRm} />}
        {tela === 'redefinir' && <RedefinirSenha {...comum} rm={rm} setRm={setRm} />}

        {!!erro && <Txt v="error">{erro}</Txt>}
      </View>

      <Servidor />
    </View>
  );

  // largo: marca à esquerda (coluna azul-marinho) e formulário à direita
  if (largo) {
    return (
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: c.bg }}>
        <View style={[estilos.colunaDaMarca, { backgroundColor: c.navy }]}>
          <View style={estilos.marcaLinha}>
            <Logo altura={88} />
            <View>
              <Txt style={[estilos.nome, { fontSize: 44 }]}>Achou?</Txt>
              <Txt style={[estilos.escola, { fontSize: 14 }]}>Etec Camargo Aranha</Txt>
            </View>
          </View>
          <Txt style={[estilos.frase, { fontSize: 34, lineHeight: 40 }]}>Perdeu algo na escola? Achou no corredor?</Txt>
          <Txt style={[estilos.fraseTexto, { fontSize: 17 }]}>Poste, comente e ajude a devolver. A comunidade colabora unida.</Txt>
        </View>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={estilos.rolagemDoFormulario} keyboardShouldPersistTaps="handled">
            {formulario}
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }} keyboardShouldPersistTaps="handled">
        {/* faixa azul com a marca */}
        <View style={[estilos.marca, { backgroundColor: c.navy, paddingTop: insets.top + 28 }]}>
          <View style={estilos.marcaLinha}>
            <Logo altura={64} />
            <View>
              <Txt style={estilos.nome}>Achou?</Txt>
              <Txt style={estilos.escola}>Etec Camargo Aranha</Txt>
            </View>
          </View>
          <Txt style={estilos.frase}>Perdeu algo na escola? Achou no corredor?</Txt>
          <Txt style={estilos.fraseTexto}>Poste, comente e ajude a devolver. A comunidade colabora unida.</Txt>
        </View>

        {formulario}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  marca: { paddingHorizontal: 24, paddingBottom: 56, gap: 8, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  marcaLinha: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  nome: { fontFamily: FONTS.brand, fontSize: 32, color: '#fff', textShadowColor: '#8099c8', textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 0 },
  escola: { fontFamily: FONTS.semi, fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  frase: { fontFamily: FONTS.brand, fontSize: 22, color: '#fff', lineHeight: 27 },
  fraseTexto: { fontFamily: FONTS.body, fontSize: 14, color: 'rgba(255,255,255,0.88)' },
  cartao: {
    marginHorizontal: 16, marginTop: -32, borderRadius: 22, borderWidth: 1, padding: 20, gap: 16,
    shadowColor: '#1b3057', shadowOpacity: 0.14, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 5,
  },
  cartaoLargo: { marginTop: 0, marginHorizontal: 0 },
  colunaDoFormulario: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  colunaDaMarca: { flex: 1, justifyContent: 'center', padding: 64, gap: 12 },
  rolagemDoFormulario: { flexGrow: 1, justifyContent: 'center', padding: 32 },
  abas: { flexDirection: 'row', borderRadius: 999, padding: 4 },
  aba: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 999 },
});
