package br.com.achou.api.domain;

import jakarta.persistence.*;

import java.time.Instant;

/**
 * Conversa privada entre duas pessoas sobre UMA publicação: o dono do anúncio (quem perdeu ou quem achou o item)
 * e o interessado (quem tocou em "É meu!" ou "Eu vi!"). Existe no máximo uma conversa por (publicação, interessado).
 */
@Entity
@Table(name = "conversas",
        uniqueConstraints = @UniqueConstraint(name = "uk_conversa_pub_interessado", columnNames = {"publicacao_id", "interessado_id"}),
        indexes = {
                @Index(name = "idx_conv_interessado", columnList = "interessado_id"),
                @Index(name = "idx_conv_pub", columnList = "publicacao_id")
        })
public class Conversa {

    private static final int TAMANHO_PREVIA = 120;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "publicacao_id", nullable = false)
    private Publicacao publicacao;

    /** Quem iniciou o contato (nunca é o autor da publicação). */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "interessado_id", nullable = false)
    private Usuario interessado;

    /** Prévia da última mensagem, guardada aqui para a lista de conversas não precisar buscar as mensagens. */
    @Column(name = "ultima_mensagem", length = TAMANHO_PREVIA)
    private String ultimaMensagem;

    @Column(name = "ultimo_autor_id")
    private Long ultimoAutorId;

    @Column(name = "atualizado_em", nullable = false)
    private Instant atualizadoEm = Instant.now();

    protected Conversa() {}

    public Conversa(Publicacao publicacao, Usuario interessado) {
        this.publicacao = publicacao;
        this.interessado = interessado;
    }

    public boolean participa(Long usuarioId) {
        return interessado.getId().equals(usuarioId) || publicacao.getAutor().getId().equals(usuarioId);
    }

    /** A outra pessoa da conversa, do ponto de vista de {@code usuarioId}. */
    public Usuario outro(Long usuarioId) {
        return interessado.getId().equals(usuarioId) ? publicacao.getAutor() : interessado;
    }

    /** Atualiza prévia e data quando chega uma mensagem nova. */
    public void registrar(Mensagem m) {
        String t = m.getTexto();
        this.ultimaMensagem = t.length() > TAMANHO_PREVIA ? t.substring(0, TAMANHO_PREVIA - 1) + "…" : t;
        this.ultimoAutorId = m.getAutor().getId();
        this.atualizadoEm = m.getCriadoEm();
    }

    public Long getId() { return id; }
    public Publicacao getPublicacao() { return publicacao; }
    public Usuario getInteressado() { return interessado; }
    public String getUltimaMensagem() { return ultimaMensagem; }
    public Long getUltimoAutorId() { return ultimoAutorId; }
    public Instant getAtualizadoEm() { return atualizadoEm; }
}
