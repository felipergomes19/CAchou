/**
 * FiltrosDoFeed — tudo que fica acima da lista de publicações:
 * destaque, busca, Todos/Perdidos/Achados, "ocultar devolvidos", categorias e subtipos.
 *
 * Este componente NÃO guarda os filtros: ele mostra o `filtro` recebido e chama `mudar(...)`
 * quando a pessoa toca em algo. Quem guarda é a tela do feed.
 */
import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import type { Categoria, Filtro, Tipo } from '@/lib/types';
import { FONTS } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeProvider';
import { Chip, ChipsRolagem, Segmentado } from '../Chips';
import { Icon } from '../Icon';
import { Txt } from '../Txt';
import { Destaque } from './Destaque';

const TIPOS: { rotulo: string; valor: Tipo | null }[] = [
  { rotulo: 'Todos', valor: null },
  { rotulo: 'Perdidos', valor: 'PERDI' },
  { rotulo: 'Achados', valor: 'ACHEI' },
];

export function FiltrosDoFeed({ filtro, mudar, textoBusca, setTextoBusca, categorias, total }: {
  filtro: Filtro;
  mudar: (alteracao: Partial<Filtro>) => void;
  textoBusca: string;                       // o que está digitado agora na busca
  setTextoBusca: (texto: string) => void;
  categorias: Categoria[];                  // vindas do servidor (/api/categorias)
  total: number | null;                     // quantos itens foram encontrados (null = carregando)
}) {
  const { c } = useTheme();

  const indiceDoTipo = TIPOS.findIndex((t) => t.valor === (filtro.tipo ?? null));
  const subtipos = categorias.find((cat) => cat.codigo === filtro.categoria)?.subcategorias ?? [];

  return (
    <View style={{ gap: 14, paddingBottom: 4 }}>
      <Destaque />

      {/* busca */}
      <View style={[estilos.busca, { backgroundColor: c.field, borderColor: c.line }]}>
        <Icon name="search" size={18} color={c.mute} />
        <TextInput
          value={textoBusca}
          onChangeText={setTextoBusca}
          placeholder="Buscar por mochila, garrafa, chave..."
          placeholderTextColor={c.mute}
          returnKeyType="search"
          style={[estilos.buscaCampo, { color: c.ink }]}
        />
      </View>

      {/* Todos / Perdidos / Achados */}
      <Segmentado
        opcoes={TIPOS.map((t) => t.rotulo)}
        indice={indiceDoTipo}
        onChange={(i) => mudar({ tipo: TIPOS[i].valor })}
      />

      {/* caixinha "Ocultar já devolvidos" */}
      <Pressable
        onPress={() => mudar({ somenteAbertos: !filtro.somenteAbertos })}
        style={estilos.caixinha}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: !!filtro.somenteAbertos }}>
        <View
          style={[
            estilos.quadrado,
            { borderColor: filtro.somenteAbertos ? c.red : c.line, backgroundColor: filtro.somenteAbertos ? c.red : 'transparent' },
          ]}>
          {filtro.somenteAbertos && <Icon name="check" size={13} color="#fff" />}
        </View>
        <Txt v="muted">Ocultar já devolvidos</Txt>
      </Pressable>

      {/* categorias */}
      <ChipsRolagem>
        <Chip rotulo="Todas" ativo={!filtro.categoria} cor="red" onPress={() => mudar({ categoria: null, subcategoria: null })} />
        {categorias.map((cat) => (
          <Chip
            key={cat.codigo} rotulo={cat.rotulo} ativo={filtro.categoria === cat.codigo} cor="red"
            onPress={() => mudar({ categoria: cat.codigo, subcategoria: null })}
          />
        ))}
      </ChipsRolagem>

      {/* subtipos da categoria escolhida (ex.: Eletrônicos → Fones, Celular...) */}
      {subtipos.length > 0 && (
        <ChipsRolagem>
          <Chip pequeno rotulo="Todos os tipos" ativo={!filtro.subcategoria} onPress={() => mudar({ subcategoria: null })} />
          {subtipos.map((nome) => (
            <Chip pequeno key={nome} rotulo={nome} ativo={filtro.subcategoria === nome} onPress={() => mudar({ subcategoria: nome })} />
          ))}
        </ChipsRolagem>
      )}

      {total !== null && <Txt v="smallMuted">{total === 1 ? '1 item encontrado' : `${total} itens encontrados`}</Txt>}
    </View>
  );
}

const estilos = StyleSheet.create({
  busca: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderRadius: 999, paddingHorizontal: 16 },
  buscaCampo: { flex: 1, paddingVertical: 11, fontFamily: FONTS.body, fontSize: 15 },
  caixinha: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  quadrado: { width: 20, height: 20, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
