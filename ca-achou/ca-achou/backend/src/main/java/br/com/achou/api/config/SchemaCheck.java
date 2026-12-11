package br.com.achou.api.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Confere, ao subir, se as tabelas de conversas/comentários/publicações do banco batem com as entidades.
 * Com {@code ddl-auto: update} o Hibernate só ADICIONA colunas: um banco criado por uma versão antiga do projeto
 * pode ficar com colunas faltando ou com colunas obrigatórias que o código atual não preenche, e aí "Eu vi!"
 * e "Excluir" falham com "Erro interno". Este aviso aparece no log do servidor e só LÊ o banco (não altera nada).
 */
@Component
class SchemaCheck implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(SchemaCheck.class);

    private static final Map<String, Set<String>> ESPERADO = Map.of(
            "publicacoes", Set.of("id", "tipo", "titulo", "descricao", "categoria", "subcategoria", "local_item",
                    "autor_id", "criado_em", "devolvido", "devolvido_em", "foto"),
            "comentarios", Set.of("id", "publicacao_id", "autor_id", "texto", "criado_em"),
            "conversas", Set.of("id", "publicacao_id", "interessado_id", "ultima_mensagem", "ultimo_autor_id",
                    "atualizado_em"),
            "mensagens", Set.of("id", "conversa_id", "autor_id", "texto", "lida", "criado_em"));

    private final JdbcTemplate jdbc;

    SchemaCheck(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public void run(ApplicationArguments args) {
        try {
            for (var e : ESPERADO.entrySet()) conferir(e.getKey(), e.getValue());
        } catch (Exception ex) {
            log.warn("Não foi possível conferir o schema do banco: {}", ex.getMessage());
        }
    }

    private void conferir(String tabela, Set<String> esperadas) {
        // colunas reais: nome em minúsculas + se é obrigatória e sem valor padrão
        List<Map<String, Object>> linhas = jdbc.queryForList(
                "select lower(column_name) as nome, is_nullable as nulavel, column_default as padrao "
                        + "from information_schema.columns where lower(table_name) = ? and table_schema = current_schema()", tabela);
        if (linhas.isEmpty()) {
            log.error("SCHEMA: a tabela '{}' não existe no banco.", tabela);
            return;
        }
        Set<String> reais = linhas.stream().map(l -> String.valueOf(l.get("nome"))).collect(Collectors.toSet());

        Set<String> faltando = esperadas.stream().filter(c -> !reais.contains(c)).collect(Collectors.toSet());
        if (!faltando.isEmpty()) log.error("SCHEMA: a tabela '{}' não tem as colunas {}.", tabela, faltando);

        Set<String> obrigatoriasExtras = linhas.stream()
                .filter(l -> "NO".equalsIgnoreCase(String.valueOf(l.get("nulavel"))) && l.get("padrao") == null)
                .map(l -> String.valueOf(l.get("nome")))
                .filter(c -> !esperadas.contains(c))
                .collect(Collectors.toSet());
        if (!obrigatoriasExtras.isEmpty()) {
            log.error("SCHEMA: a tabela '{}' tem colunas obrigatórias que o código não preenche: {} "
                    + "(inserir/excluir nela vai falhar).", tabela, obrigatoriasExtras);
        }
    }
}
