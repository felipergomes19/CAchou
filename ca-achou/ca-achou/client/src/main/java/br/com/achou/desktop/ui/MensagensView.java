package br.com.achou.desktop.ui;

import br.com.achou.desktop.api.Dtos;
import br.com.achou.desktop.util.Fmt;
import javafx.geometry.Pos;
import javafx.scene.control.Label;
import javafx.scene.control.ScrollPane;
import javafx.scene.layout.*;

/**
 * Aba Mensagens: lista de conversas e a conversa aberta.
 * Em janelas largas (≥ 760 px) as duas aparecem lado a lado; nas estreitas, uma de cada vez (botão voltar).
 */
public final class MensagensView extends HBox {

    private static final double LARGURA_DIVIDIDA = 760;
    private static final double LARGURA_LISTA = 380;

    private final VBox itens = new VBox(4);
    private final VBox colunaLista = new VBox(10);
    private final StackPane areaChat = new StackPane();
    private final VBox semConversa;

    private ChatPanel painel;
    private Long abertaId;
    private boolean dividido = true;

    public MensagensView() {
        getStyleClass().add("mensagens");
        setSpacing(18);
        setFillHeight(true);

        Label titulo = Ui.texto("Mensagens", "box-title");
        Label sub = Ui.texto("Conversas sobre itens perdidos e achados.", "muted", "small");
        ScrollPane rolagemLista = new ScrollPane(itens);
        rolagemLista.setFitToWidth(true);
        rolagemLista.setHbarPolicy(ScrollPane.ScrollBarPolicy.NEVER);
        rolagemLista.getStyleClass().add("page");
        VBox.setVgrow(rolagemLista, Priority.ALWAYS);
        colunaLista.getChildren().addAll(new VBox(2, titulo, sub), rolagemLista);
        colunaLista.getStyleClass().addAll("box", "chat-list-box");

        semConversa = new VBox(8, Icons.de("message", 44, "icon-mute"), Ui.texto("Escolha uma conversa", "box-title"),
                Ui.paragrafo("Ou toque em \"É meu!\" / \"Eu vi!\" em uma publicação para começar uma nova.", "muted"));
        semConversa.setAlignment(Pos.CENTER);
        semConversa.getStyleClass().add("empty");
        semConversa.setMaxWidth(Double.MAX_VALUE);
        semConversa.setMaxHeight(Double.MAX_VALUE);
        areaChat.getStyleClass().add("chat-area");
        HBox.setHgrow(areaChat, Priority.ALWAYS);

        getChildren().addAll(colunaLista, areaChat);

        ChatHub.conversas.addListener((javafx.collections.ListChangeListener<Dtos.Conversa>) c -> desenharLista());
        widthProperty().addListener((o, a, b) -> {
            boolean largo = b.doubleValue() >= LARGURA_DIVIDIDA;
            if (largo != dividido) {
                dividido = largo;
                ajustar();
            }
        });
        visibleProperty().addListener((o, a, v) -> {
            if (painel != null) painel.setAtivo(v);
            if (v) ChatHub.atualizar();
        });
        desenharLista();
        ajustar();
    }

    /** Abre a conversa {@code id}; {@code sugestao} (ou null) vai pré-preenchida no campo de texto. */
    public void abrir(long id, String sugestao) {
        if (painel != null) painel.parar();
        abertaId = id;
        painel = new ChatPanel(id, sugestao, this::fechar);
        areaChat.getChildren().setAll(painel);
        desenharLista();
        ajustar();
    }

    /** Busca já as mensagens novas da conversa aberta (botão "Atualizar"); sem conversa aberta não faz nada. */
    public void atualizar() {
        if (painel != null) painel.atualizar();
    }

    private void fechar() {
        if (painel != null) painel.parar();
        painel = null;
        abertaId = null;
        areaChat.getChildren().clear();
        desenharLista();
        ajustar();
        ChatHub.atualizar();
    }

    private void ajustar() {
        boolean temChat = painel != null;
        boolean mostrarLista = dividido || !temChat;
        boolean mostrarChat = dividido || temChat;

        colunaLista.setVisible(mostrarLista);
        colunaLista.setManaged(mostrarLista);
        colunaLista.setMinWidth(dividido ? LARGURA_LISTA : 0);
        colunaLista.setPrefWidth(dividido ? LARGURA_LISTA : 10_000);
        colunaLista.setMaxWidth(dividido ? LARGURA_LISTA : Double.MAX_VALUE);
        HBox.setHgrow(colunaLista, dividido ? Priority.NEVER : Priority.ALWAYS);

        areaChat.setVisible(mostrarChat);
        areaChat.setManaged(mostrarChat);
        if (!temChat) areaChat.getChildren().setAll(semConversa);
        if (temChat) painel.mostrarVoltar(!dividido);
    }

    private void desenharLista() {
        itens.getChildren().clear();
        if (ChatHub.conversas.isEmpty()) {
            itens.getChildren().add(Ui.paragrafo("Você ainda não tem conversas. Toque em \"É meu!\" ou \"Eu vi!\" "
                    + "em uma publicação para falar com quem postou.", "muted"));
            return;
        }
        for (Dtos.Conversa c : ChatHub.conversas) itens.getChildren().add(linha(c));
    }

    private HBox linha(Dtos.Conversa c) {
        Avatar av = new Avatar(44);
        av.definir(c.outro().nomeCompleto(), c.outro().fotoUrl());

        boolean perdi = "perdi".equalsIgnoreCase(c.publicacao().tipo());
        Label nome = Ui.texto(c.outro().nomeCompleto(), "conv-name");
        nome.setMaxWidth(Double.MAX_VALUE);
        HBox.setHgrow(nome, Priority.ALWAYS);
        Label hora = Ui.texto(Fmt.curta(c.atualizadoEm()), "muted", "small");

        Label tipo = Ui.texto(perdi ? "PERDI" : "ACHEI", "conv-tipo", perdi ? "conv-tipo-perdi" : "conv-tipo-achei");
        tipo.setMinWidth(Region.USE_PREF_SIZE);
        Label item = Ui.texto(c.publicacao().titulo(), "muted", "small");
        item.setMaxWidth(Double.MAX_VALUE);
        HBox.setHgrow(item, Priority.ALWAYS);

        String previa = c.ultimaMensagem() == null ? "Nenhuma mensagem ainda"
                : (c.ultimaMinha() ? "Você: " : "") + c.ultimaMensagem();
        Label texto = Ui.texto(previa, c.naoLidas() > 0 ? "conv-previa-nova" : "muted", "small");
        texto.setMaxWidth(Double.MAX_VALUE);
        HBox.setHgrow(texto, Priority.ALWAYS);
        Label selo = ChatHub.selo((int) c.naoLidas());

        selo.setMinWidth(Region.USE_PREF_SIZE);
        hora.setMinWidth(Region.USE_PREF_SIZE);
        VBox meio = new VBox(2, new HBox(6, nome, hora), new HBox(6, tipo, item), new HBox(6, texto, selo));
        meio.setMinWidth(0);
        HBox.setHgrow(meio, Priority.ALWAYS);
        HBox l = new HBox(12, av, meio);
        l.setAlignment(Pos.CENTER_LEFT);
        l.getStyleClass().add("conv-row");
        if (abertaId != null && abertaId.equals(c.id())) l.getStyleClass().add("conv-row-ativa");
        l.setOnMouseClicked(e -> abrir(c.id(), null));
        return l;
    }
}
