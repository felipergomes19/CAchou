package br.com.achou.api.service;

import br.com.achou.api.domain.Conversa;
import br.com.achou.api.domain.Mensagem;
import br.com.achou.api.domain.Publicacao;
import br.com.achou.api.domain.Usuario;
import br.com.achou.api.dto.Dtos.*;
import br.com.achou.api.repository.ConversaRepository;
import br.com.achou.api.repository.MensagemRepository;
import br.com.achou.api.repository.PublicacaoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Chat entre quem perdeu e quem achou um item. Cada conversa é sobre uma publicação e tem exatamente 2 pessoas. */
@Service
public class ConversaService {

    private final ConversaRepository conversas;
    private final MensagemRepository mensagens;
    private final PublicacaoRepository publicacoes;
    private final UsuarioService usuarios;
    private final Mapper mapper;

    public ConversaService(ConversaRepository conversas, MensagemRepository mensagens,
                           PublicacaoRepository publicacoes, UsuarioService usuarios, Mapper mapper) {
        this.conversas = conversas;
        this.mensagens = mensagens;
        this.publicacoes = publicacoes;
        this.usuarios = usuarios;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<ConversaDto> listar(Long usuarioId) {
        List<Conversa> lista = conversas.doUsuario(usuarioId);
        Map<Long, Long> naoLidas = new HashMap<>();
        if (!lista.isEmpty()) {
            var ids = lista.stream().map(Conversa::getId).toList();
            for (Object[] linha : mensagens.contarNaoLidasPorConversa(ids, usuarioId)) {
                naoLidas.put((Long) linha[0], (Long) linha[1]);
            }
        }
        return lista.stream().map(c -> dto(c, usuarioId, naoLidas.getOrDefault(c.getId(), 0L))).toList();
    }

    /** Abre a conversa sobre a publicação (ou devolve a que já existe). {@code texto} opcional vira a 1ª mensagem. */
    @Transactional
    public ConversaDto iniciar(Long usuarioId, ConversaRequest r) {
        Publicacao p = publicacoes.findWithAutorById(r.publicacaoId())
                .orElseThrow(() -> ApiException.naoEncontrado("Publicação não encontrada."));
        if (p.getAutor().getId().equals(usuarioId)) {
            throw ApiException.invalido("Você não pode conversar consigo mesmo.");
        }
        Usuario eu = usuarios.obter(usuarioId);
        Conversa c = conversas.findByPublicacaoIdAndInteressadoId(p.getId(), usuarioId).orElse(null);
        if (c == null) {
            if (p.isDevolvido()) throw ApiException.invalido("Este item já foi devolvido.");
            c = conversas.save(new Conversa(p, eu));
        }
        String texto = r.texto() == null ? "" : r.texto().trim();
        if (!texto.isEmpty()) gravar(c, eu, texto);
        return dto(c, usuarioId, naoLidasDe(c.getId(), usuarioId));
    }

    @Transactional(readOnly = true)
    public ConversaDto obter(Long usuarioId, Long conversaId) {
        Conversa c = daParticipante(usuarioId, conversaId);
        return dto(c, usuarioId, naoLidasDe(c.getId(), usuarioId));
    }

    /** Lista as mensagens (só as com id maior que {@code depois}, se informado) e marca as da outra pessoa como lidas. */
    @Transactional
    public List<ChatMensagemDto> listarMensagens(Long usuarioId, Long conversaId, Long depois) {
        Conversa c = daParticipante(usuarioId, conversaId);
        mensagens.marcarComoLidas(c.getId(), usuarioId);
        return mensagens.findByConversaIdAndIdGreaterThanOrderByIdAsc(c.getId(), depois == null ? 0L : depois)
                .stream().map(m -> dto(m, usuarioId)).toList();
    }

    @Transactional
    public ChatMensagemDto enviar(Long usuarioId, Long conversaId, ChatMensagemRequest r) {
        Conversa c = daParticipante(usuarioId, conversaId);
        return dto(gravar(c, usuarios.obter(usuarioId), r.texto().trim()), usuarioId);
    }

    @Transactional(readOnly = true)
    public NaoLidasDto naoLidas(Long usuarioId) {
        return new NaoLidasDto(mensagens.contarNaoLidas(usuarioId));
    }

    /** Chamado ao excluir uma publicação: apaga as conversas dela (e as mensagens, antes, por causa da chave estrangeira). */
    @Transactional
    public void apagarDaPublicacao(Long publicacaoId) {
        mensagens.apagarDaPublicacao(publicacaoId);
        conversas.apagarDaPublicacao(publicacaoId);
    }

    // ---------- internos ----------

    /** Carrega a conversa garantindo que a pessoa participa dela (404 se não existir, 403 se for de outras pessoas). */
    private Conversa daParticipante(Long usuarioId, Long id) {
        Conversa c = conversas.findWithDetalhesById(id)
                .orElseThrow(() -> ApiException.naoEncontrado("Conversa não encontrada."));
        if (!c.participa(usuarioId)) throw ApiException.proibido("Você não participa desta conversa.");
        return c;
    }

    private Mensagem gravar(Conversa c, Usuario autor, String texto) {
        Mensagem m = mensagens.save(new Mensagem(c, autor, texto));
        c.registrar(m);
        return m;
    }

    private long naoLidasDe(Long conversaId, Long usuarioId) {
        for (Object[] linha : mensagens.contarNaoLidasPorConversa(List.of(conversaId), usuarioId)) {
            return (Long) linha[1];
        }
        return 0L;
    }

    private ConversaDto dto(Conversa c, Long usuarioId, long naoLidas) {
        Publicacao p = c.getPublicacao();
        var resumo = new PublicacaoResumoDto(p.getId(), p.getTipo(), p.getTitulo(),
                p.getFoto() == null ? null : Mapper.ARQUIVOS + p.getFoto(), p.isDevolvido(),
                p.getAutor().getId().equals(usuarioId));
        return new ConversaDto(c.getId(), resumo, mapper.autor(c.outro(usuarioId)), c.getUltimaMensagem(),
                usuarioId.equals(c.getUltimoAutorId()), c.getAtualizadoEm(), naoLidas);
    }

    private ChatMensagemDto dto(Mensagem m, Long usuarioId) {
        return new ChatMensagemDto(m.getId(), m.getAutor().getId(), m.getTexto(), m.getCriadoEm(),
                m.getAutor().getId().equals(usuarioId));
    }
}
