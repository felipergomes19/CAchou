package br.com.achou.api.repository;

import br.com.achou.api.domain.Conversa;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ConversaRepository extends JpaRepository<Conversa, Long> {

    /** Conversas em que a pessoa participa (como dona do anúncio ou como interessada), a mais recente primeiro. */
    @EntityGraph(attributePaths = {"publicacao", "publicacao.autor", "interessado"})
    @Query("select c from Conversa c where c.interessado.id = :uid or c.publicacao.autor.id = :uid "
            + "order by c.atualizadoEm desc, c.id desc")
    List<Conversa> doUsuario(@Param("uid") Long usuarioId);

    @EntityGraph(attributePaths = {"publicacao", "publicacao.autor", "interessado"})
    Optional<Conversa> findWithDetalhesById(Long id);

    @EntityGraph(attributePaths = {"publicacao", "publicacao.autor", "interessado"})
    Optional<Conversa> findByPublicacaoIdAndInteressadoId(Long publicacaoId, Long interessadoId);

    @Modifying
    @Query("delete from Conversa c where c.publicacao.id = :id")
    void apagarDaPublicacao(@Param("id") Long id);
}
