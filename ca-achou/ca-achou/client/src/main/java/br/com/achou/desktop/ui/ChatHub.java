package br.com.achou.desktop.ui;

import br.com.achou.desktop.api.ApiException;
import br.com.achou.desktop.api.Dtos;
import br.com.achou.desktop.util.Async;
import javafx.animation.Animation;
import javafx.animation.KeyFrame;
import javafx.animation.Timeline;
import javafx.beans.property.IntegerProperty;
import javafx.beans.property.SimpleIntegerProperty;
import javafx.collections.FXCollections;
import javafx.collections.ObservableList;
import javafx.scene.control.Label;
import javafx.util.Duration;

/**
 * Estado compartilhado do chat: lista de conversas e total de mensagens não lidas.
 * Consulta o servidor a cada 15 s enquanto há alguém logado (polling; não há WebSocket).
 */
public final class ChatHub {

    public static final IntegerProperty naoLidas = new SimpleIntegerProperty();
    public static final ObservableList<Dtos.Conversa> conversas = FXCollections.observableArrayList();

    private static Timeline relogio;

    private ChatHub() {}

    /** Começa a atualizar (chamado ao entrar no app). */
    public static void iniciar() {
        parar();
        atualizar();
        relogio = new Timeline(new KeyFrame(Duration.seconds(15), e -> atualizar()));
        relogio.setCycleCount(Animation.INDEFINITE);
        relogio.play();
    }

    /** Para e limpa tudo (chamado ao sair). */
    public static void parar() {
        if (relogio != null) relogio.stop();
        relogio = null;
        conversas.clear();
        naoLidas.set(0);
    }

    public static void atualizar() {
        if (Ctx.usuario.get() == null) return;
        Async.run(Ctx.api::conversas, lista -> {
            if (Ctx.usuario.get() == null) return; // saiu enquanto a resposta vinha
            conversas.setAll(lista);
            naoLidas.set((int) Math.min(Integer.MAX_VALUE, lista.stream().mapToLong(Dtos.Conversa::naoLidas).sum()));
        }, t -> {
            // falha de rede no polling é silenciosa; só a sessão expirada precisa de aviso
            if (t instanceof ApiException a && a.status() == 401) Ctx.erro(t);
        });
    }

    /**
     * "É meu!" / "Eu vi!": abre (ou retoma) a conversa com o dono da publicação e vai para a aba Mensagens,
     * com uma mensagem sugerida no campo (não é enviada sozinha).
     */
    public static void iniciarSobre(Dtos.Publicacao p) {
        boolean achei = "achei".equalsIgnoreCase(p.tipo());
        String sugestao = achei ? "Oi! Acho que esse item é meu: " + p.titulo() + "."
                : "Oi! Acho que vi o item que você perdeu: " + p.titulo() + ".";
        Async.run(() -> Ctx.api.iniciarConversa(p.id(), null), c -> {
            atualizar();
            // conversa que já tem mensagens não precisa de texto sugerido
            Ctx.abrirConversa.accept(c.id(), c.ultimaMensagem() == null ? sugestao : null);
        });
    }

    /** Selo vermelho com um número; some quando o valor é zero. */
    public static Label selo(int valor) {
        Label l = new Label();
        l.getStyleClass().add("badge");
        definirSelo(l, valor);
        return l;
    }

    public static void definirSelo(Label l, int valor) {
        l.setText(valor > 99 ? "99+" : String.valueOf(valor));
        l.setVisible(valor > 0);
        l.setManaged(valor > 0);
    }
}
