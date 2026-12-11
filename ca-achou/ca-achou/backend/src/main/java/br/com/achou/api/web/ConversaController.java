package br.com.achou.api.web;

import br.com.achou.api.dto.Dtos.*;
import br.com.achou.api.security.UserPrincipal;
import br.com.achou.api.service.ConversaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Chat entre quem perdeu e quem achou. Todas as rotas exigem login e só enxergam conversas da própria pessoa. */
@RestController
@RequestMapping("/api/conversas")
public class ConversaController {

    private final ConversaService service;

    public ConversaController(ConversaService service) {
        this.service = service;
    }

    @GetMapping
    public List<ConversaDto> listar(@AuthenticationPrincipal UserPrincipal u) {
        return service.listar(u.id());
    }

    /** Inicia (ou retoma) a conversa sobre uma publicação. */
    @PostMapping
    public ConversaDto iniciar(@AuthenticationPrincipal UserPrincipal u, @Valid @RequestBody ConversaRequest r) {
        return service.iniciar(u.id(), r);
    }

    /** Total de mensagens não lidas (selo/sino). */
    @GetMapping("/nao-lidas")
    public NaoLidasDto naoLidas(@AuthenticationPrincipal UserPrincipal u) {
        return service.naoLidas(u.id());
    }

    @GetMapping("/{id}")
    public ConversaDto obter(@AuthenticationPrincipal UserPrincipal u, @PathVariable Long id) {
        return service.obter(u.id(), id);
    }

    /** Mensagens da conversa; {@code depois} traz só as mais novas que esse id. Marca as recebidas como lidas. */
    @GetMapping("/{id}/mensagens")
    public List<ChatMensagemDto> mensagens(@AuthenticationPrincipal UserPrincipal u, @PathVariable Long id,
                                           @RequestParam(required = false) Long depois) {
        return service.listarMensagens(u.id(), id, depois);
    }

    @PostMapping("/{id}/mensagens")
    @ResponseStatus(HttpStatus.CREATED)
    public ChatMensagemDto enviar(@AuthenticationPrincipal UserPrincipal u, @PathVariable Long id,
                                  @Valid @RequestBody ChatMensagemRequest r) {
        return service.enviar(u.id(), id, r);
    }
}
