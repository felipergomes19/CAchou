package br.com.achou.desktop.ui;

import br.com.achou.desktop.api.ApiClient;
import br.com.achou.desktop.api.Dtos;
import br.com.achou.desktop.util.Async;
import br.com.achou.desktop.util.Fmt;
import br.com.achou.desktop.util.Imagens;
import javafx.geometry.Pos;
import javafx.scene.control.Button;
import javafx.scene.control.Label;
import javafx.scene.image.ImageView;
import javafx.scene.layout.*;
import javafx.scene.shape.Rectangle;

/** Barra lateral do feed (janelas largas): "Contato direto" (conversas recentes) e "Perdidos" (últimos anúncios). */
final class Lateral extends VBox {

    private static final int MAXIMO = 5;

    private final VBox contatos = new VBox(2);
    private final VBox perdidos = new VBox(2);
    private final Runnable aoVerTodos;

    Lateral(Runnable aoVerTodosPerdidos) {
        super(16);
        this.aoVerTodos = aoVerTodosPerdidos;
        setMinWidth(360);
        setPrefWidth(360);
        setMaxWidth(360);

        VBox cartaoContato = Ui.caixa("Contato direto", "Suas conversas mais recentes.");
        cartaoContato.getChildren().add(contatos);
        Button todas = Ui.botao("Ver todas as mensagens", "ghost", "message", () -> Ctx.irPara.accept("mensagens"));
        todas.getStyleClass().setAll("btn-text");
        todas.setGraphic(Icons.de("message", 16, "icon-accent"));
        cartaoContato.getChildren().add(todas);

        VBox cartaoPerdidos = Ui.caixa("Perdidos", "Itens que alguém ainda procura.");
        cartaoPerdidos.getChildren().add(perdidos);
        Button verTodos = Ui.botao("Ver todos os perdidos", "ghost", null, aoVerTodos);
        verTodos.getStyleClass().setAll("btn-text");
        cartaoPerdidos.getChildren().add(verTodos);

        getChildren().addAll(cartaoContato, cartaoPerdidos);

        ChatHub.conversas.addListener((javafx.collections.ListChangeListener<Dtos.Conversa>) c -> desenharContatos());
        desenharContatos();
        atualizarPerdidos();
    }

    // ------------------------------------------------------------ contato direto

    private void desenharContatos() {
        contatos.getChildren().clear();
        if (ChatHub.conversas.isEmpty()) {
            contatos.getChildren().add(Ui.paragrafo("Toque em \"É meu!\" ou \"Eu vi!\" em uma publicação para conversar.",
                    "muted", "small"));
            return;
        }
        ChatHub.conversas.stream().limit(MAXIMO).forEach(c -> contatos.getChildren().add(linhaContato(c)));
    }

    private HBox linhaContato(Dtos.Conversa c) {
        Avatar av = new Avatar(38);
        av.definir(c.outro().nomeCompleto(), c.outro().fotoUrl());
        Label nome = Ui.texto(c.outro().nomeCompleto(), "conv-name");
        String previa = c.ultimaMensagem() == null ? "Nenhuma mensagem ainda"
                : (c.ultimaMinha() ? "Você: " : "") + c.ultimaMensagem();
        Label texto = Ui.texto(previa, c.naoLidas() > 0 ? "conv-previa-nova" : "muted", "small");
        texto.setMaxWidth(Double.MAX_VALUE);
        VBox meio = new VBox(1, nome, texto);
        meio.setMinWidth(0);
        HBox.setHgrow(meio, Priority.ALWAYS);
        HBox l = new HBox(10, av, meio, ChatHub.selo((int) c.naoLidas()));
        l.setAlignment(Pos.CENTER_LEFT);
        l.getStyleClass().add("conv-row");
        l.setOnMouseClicked(e -> Ctx.abrirConversa.accept(c.id(), null));
        return l;
    }

    // ------------------------------------------------------------ perdidos

    void atualizarPerdidos() {
        var filtro = new ApiClient.Filtro("PERDI", null, null, "", true, false);
        Async.run(() -> Ctx.api.listar(filtro, 0, MAXIMO), res -> {
            perdidos.getChildren().clear();
            if (res.itens().isEmpty()) {
                perdidos.getChildren().add(Ui.paragrafo("Nenhum item perdido em aberto agora.", "muted", "small"));
            }
            for (Dtos.Publicacao p : res.itens()) perdidos.getChildren().add(linhaPerdido(p));
        }, t -> { });
    }

    private HBox linhaPerdido(Dtos.Publicacao p) {
        StackPane foto = new StackPane(Icons.de("image", 18, "icon-mute"));
        foto.getStyleClass().add("chat-thumb");
        foto.setMinSize(44, 44);
        foto.setPrefSize(44, 44);
        foto.setMaxSize(44, 44);
        Rectangle recorte = new Rectangle(44, 44);
        recorte.setArcWidth(14);
        recorte.setArcHeight(14);
        foto.setClip(recorte);
        if (p.fotoUrl() != null) {
            ImageView iv = new ImageView();
            iv.setFitWidth(44);
            iv.setFitHeight(44);
            iv.setPreserveRatio(false);
            Imagens.carregar(p.fotoUrl(), 140, img -> {
                iv.setImage(img);
                foto.getChildren().setAll(iv);
            });
        }
        Label titulo = Ui.texto(p.titulo(), "conv-name");
        titulo.setMaxWidth(Double.MAX_VALUE);
        Label sub = Ui.texto(p.local() + " · " + Fmt.ago(p.criadoEm()), "muted", "small");
        sub.setMaxWidth(Double.MAX_VALUE);
        VBox meio = new VBox(1, titulo, sub);
        meio.setMinWidth(0);
        HBox.setHgrow(meio, Priority.ALWAYS);

        HBox l = new HBox(10, foto, meio);
        l.setAlignment(Pos.CENTER_LEFT);
        l.getStyleClass().add("conv-row");
        if (!p.minha()) {
            Button eu = new Button("Eu vi!");
            eu.getStyleClass().addAll("btn-text", "btn-claim");
            eu.setMinWidth(Region.USE_PREF_SIZE); // não deixa o botão ser cortado pelo título longo
            eu.setOnAction(e -> ChatHub.iniciarSobre(p));
            l.getChildren().add(eu);
        }
        return l;
    }
}
