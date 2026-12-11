package br.com.achou.api.domain;

import jakarta.persistence.*;

import java.time.Instant;

/** Uma mensagem dentro de uma {@link Conversa}. "lida" vale para a OUTRA pessoa (quem não escreveu). */
@Entity
@Table(name = "mensagens", indexes = @Index(name = "idx_msg_conversa", columnList = "conversa_id"))
public class Mensagem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "conversa_id", nullable = false)
    private Conversa conversa;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "autor_id", nullable = false)
    private Usuario autor;

    @Column(nullable = false, length = 500)
    private String texto;

    @Column(nullable = false)
    private boolean lida = false;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm = Instant.now();

    protected Mensagem() {}

    public Mensagem(Conversa conversa, Usuario autor, String texto) {
        this.conversa = conversa;
        this.autor = autor;
        this.texto = texto;
    }

    public Long getId() { return id; }
    public Conversa getConversa() { return conversa; }
    public Usuario getAutor() { return autor; }
    public String getTexto() { return texto; }
    public boolean isLida() { return lida; }
    public Instant getCriadoEm() { return criadoEm; }
}
