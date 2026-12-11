package br.com.achou.api.repository;

import br.com.achou.api.domain.Mensagem;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface MensagemRepository extends JpaRepository<Mensagem, Long> {

    /** Mensagens em ordem cronológica (o id cresce com o tempo); {@code depois = 0} traz todas. */
    @EntityGraph(attributePaths = "autor")
    List<Mensagem> findByConversaIdAndIdGreaterThanOrderByIdAsc(Long conversaId, Long depois);

    /** Marca como lidas as mensagens que a OUTRA pessoa enviou nesta conversa. */
    @Modifying
    @Query("update Mensagem m set m.lida = true where m.conversa.id = :cid and m.autor.id <> :uid and m.lida = false")
    int marcarComoLidas(@Param("cid") Long conversaId, @Param("uid") Long usuarioId);

    @Query("select count(m) from Mensagem m where m.lida = false and m.autor.id <> :uid "
            + "and (m.conversa.interessado.id = :uid or m.conversa.publicacao.autor.id = :uid)")
    long contarNaoLidas(@Param("uid") Long usuarioId);

    @Query("select m.conversa.id, count(m) from Mensagem m "
            + "where m.conversa.id in :ids and m.autor.id <> :uid and m.lida = false group by m.conversa.id")
    List<Object[]> contarNaoLidasPorConversa(@Param("ids") Collection<Long> ids, @Param("uid") Long usuarioId);

    @Modifying
    @Query("delete from Mensagem m where m.conversa.id in (select c.id from Conversa c where c.publicacao.id = :id)")
    void apagarDaPublicacao(@Param("id") Long id);
}
