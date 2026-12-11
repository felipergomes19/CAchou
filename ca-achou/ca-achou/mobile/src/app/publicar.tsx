/**
 * PUBLICAR NOVO ITEM — formulário em tela cheia (abre por cima, como um "modal").
 *
 * Passos ao tocar em "Publicar item":
 *   1) confere os campos obrigatórios;
 *   2) cria a publicação no servidor (POST /api/publicacoes);
 *   3) se houver foto, envia a foto em seguida (PUT /api/publicacoes/{id}/foto);
 *   4) manda o feed recarregar e fecha a tela.
 */
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { CampoFoto } from '@/components/CampoFoto';
import { Chip } from '@/components/Chips';
import { Field } from '@/components/Field';
import { Txt } from '@/components/Txt';
import { api } from '@/lib/api';
import { atualizarFeed } from '@/lib/events';
import type { Foto } from '@/lib/images';
import type { Categoria, Tipo } from '@/lib/types';
import { useToast } from '@/state/Toast';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';

/** O backend aceita "Outro" como tipo de item em qualquer categoria. */
const SUBTIPO_OUTRO = 'Outro';

export default function Publicar() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { toast } = useToast();
  const params = useLocalSearchParams<{ tipo?: string }>(); // o feed pode abrir já com "Perdi" ou "Achei"

  const [tipo, setTipo] = useState<Tipo>(params.tipo === 'ACHEI' ? 'ACHEI' : 'PERDI');
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [local, setLocal] = useState('');
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoria, setCategoria] = useState<Categoria | null>(null);
  const [subtipo, setSubtipo] = useState<string | null>(null);
  const [foto, setFoto] = useState<Foto | null>(null);
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    api.categorias().then(setCategorias).catch((e) => setErro(e.message));
  }, []);

  async function publicar() {
    // 1) campos obrigatórios (mesmas regras do backend)
    if (!titulo.trim()) return setErro('Informe o título do item.');
    if (!categoria) return setErro('Escolha uma categoria.');
    if (!subtipo) return setErro('Escolha o tipo do item (ou "Outro").');
    if (!local.trim()) return setErro('Informe o local aproximado.');

    setErro('');
    setOcupado(true);
    try {
      // 2) cria a publicação
      const criada = await api.criar({
        tipo,
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        categoria: categoria.codigo,
        subcategoria: subtipo,
        local: local.trim(),
      });

      // 3) envia a foto (se der erro aqui, o item já foi publicado — só avisamos)
      let aviso: string | null = null;
      if (foto) {
        try {
          await api.enviarFoto(criada.id, foto.uri);
        } catch (e) {
          aviso = `Item publicado, mas a foto não pôde ser enviada: ${e instanceof Error ? e.message : ''}`;
        }
      }

      // 4) atualiza o feed e fecha
      atualizarFeed();
      router.dismissAll();
      toast(aviso ?? 'Item publicado!');
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Algo deu errado.');
    } finally {
      setOcupado(false);
    }
  }

  /** Cartão de escolha "Perdi" / "Encontrei". */
  const cartaoDeTipo = (valor: Tipo, rotulo: string) => (
    <Pressable
      onPress={() => setTipo(valor)}
      style={[estilos.cartaoTipo, tipo === valor ? { borderColor: c.red, backgroundColor: c.redSoft } : { borderColor: c.line }]}>
      <Txt style={{ fontFamily: FONTS.bold, color: tipo === valor ? c.red : c.ink }}>{rotulo}</Txt>
    </Pressable>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.card }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 24, gap: 14, width: '100%', maxWidth: 640, alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
        <Txt style={{ fontFamily: FONTS.brand, fontSize: 24, color: c.red }}>Publicar novo item</Txt>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          {cartaoDeTipo('PERDI', 'Perdi um item')}
          {cartaoDeTipo('ACHEI', 'Encontrei algo')}
        </View>

        <Field
          rotulo="Título do item" value={titulo} onChangeText={(v) => setTitulo(v.slice(0, 60))}
          placeholder="Ex.: Garrafa térmica azul com adesivo"
        />

        {/* categoria */}
        <View style={{ gap: 6 }}>
          <Txt v="label">Categoria</Txt>
          <View style={estilos.quebra}>
            {categorias.map((cat) => (
              <Chip
                key={cat.codigo} rotulo={cat.rotulo} ativo={categoria?.codigo === cat.codigo} cor="red"
                onPress={() => {
                  setCategoria(cat);
                  setSubtipo(null); // cada categoria tem os seus próprios tipos
                }}
              />
            ))}
          </View>
        </View>

        {/* tipo do item (depende da categoria escolhida) */}
        {categoria && (
          <View style={{ gap: 6 }}>
            <Txt v="label">Tipo do item</Txt>
            <View style={estilos.quebra}>
              {[...categoria.subcategorias, SUBTIPO_OUTRO].map((nome) => (
                <Chip pequeno key={nome} rotulo={nome} ativo={subtipo === nome} onPress={() => setSubtipo(nome)} />
              ))}
            </View>
          </View>
        )}

        <Field
          rotulo="Descrição detalhada" value={descricao} onChangeText={(v) => setDescricao(v.slice(0, 300))} multiline
          placeholder="Cor, marca, chaveiros, marcas de uso ou outros detalhes"
        />
        <Field
          rotulo="Local aproximado" value={local} onChangeText={(v) => setLocal(v.slice(0, 50))}
          placeholder="Ex.: Pátio central, Sala 14, Quadra"
        />

        <CampoFoto foto={foto} setFoto={setFoto} />

        {!!erro && <Txt v="error">{erro}</Txt>}

        <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'flex-end' }}>
          <Button titulo="Cancelar" tipo="ghost" onPress={() => router.back()} />
          <Button titulo="Publicar item" onPress={publicar} ocupado={ocupado} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  cartaoTipo: { flex: 1, borderWidth: 2, borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  quebra: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
