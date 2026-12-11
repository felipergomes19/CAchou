package br.com.achou.desktop.ui;

import javafx.geometry.Insets;
import javafx.geometry.Pos;
import javafx.scene.control.Button;
import javafx.scene.control.Label;
import javafx.scene.control.ToggleButton;
import javafx.scene.control.ToggleGroup;
import javafx.scene.layout.*;
import javafx.scene.paint.Color;

/** Casca do app logado: cabeçalho com navegação + páginas (Início, Mensagens, Perfil, Ajustes). */
public final class MainView extends BorderPane {

    private final FeedView feed = new FeedView();
    private final ProfileView perfil = new ProfileView();
    private final SettingsView ajustes = new SettingsView();
    private final MensagensView mensagens = new MensagensView();
    private final StackPane paginas = new StackPane(feed, mensagens, perfil, ajustes);
    private final ToggleButton navInicio = nav("Início", "home");
    private final ToggleButton navMensagens = nav("Mensagens", "message");
    private final Label seloNav = ChatHub.selo(0);
    private final ToggleButton navPerfil = nav("Perfil", "user");
    private final ToggleButton navAjustes = nav("Ajustes", "settings");

    public MainView() {
        setTop(cabecalho());
        setCenter(paginas);
        setBottom(rodape());

        mensagens.setMaxWidth(1760);
        StackPane.setAlignment(mensagens, Pos.TOP_CENTER);

        ToggleGroup g = new ToggleGroup();
        for (ToggleButton b : new ToggleButton[]{navInicio, navMensagens, navPerfil, navAjustes}) b.setToggleGroup(g);
        g.selectedToggleProperty().addListener((o, a, n) -> {
            if (n == null) a.setSelected(true);
            else irPara(n == navInicio ? "inicio" : n == navMensagens ? "mensagens" : n == navPerfil ? "perfil" : "ajustes");
        });
        Ctx.irPara = this::irPara;
        Ctx.atualizarFeed = feed::recarregar;
        Ctx.abrirConversa = (id, sugestao) -> {
            irPara("mensagens");
            mensagens.abrir(id, sugestao);
        };
        ChatHub.iniciar(); // consulta as conversas e o total de não lidas enquanto o app está aberto
        irPara("inicio");
    }

    private void irPara(String pagina) {
        feed.setVisible("inicio".equals(pagina));
        mensagens.setVisible("mensagens".equals(pagina));
        perfil.setVisible("perfil".equals(pagina));
        ajustes.setVisible("ajustes".equals(pagina));
        feed.setManaged(feed.isVisible());
        mensagens.setManaged(mensagens.isVisible());
        perfil.setManaged(perfil.isVisible());
        ajustes.setManaged(ajustes.isVisible());

        ToggleButton alvo = switch (pagina) {
            case "mensagens" -> navMensagens;
            case "perfil" -> navPerfil;
            case "ajustes" -> navAjustes;
            default -> navInicio;
        };
        if (!alvo.isSelected()) alvo.setSelected(true);
        if (alvo == navPerfil) perfil.atualizar();
        if (alvo == navAjustes) ajustes.atualizar();
    }

    private VBox cabecalho() {
        Label nome = Ui.texto("Achou?", "brand-title");
        Label sub = Ui.texto("Etec Camargo Aranha", "brand-sub");
        HBox marca = new HBox(10, Logo.criar(44, Color.WHITE), new VBox(0, nome, sub));
        marca.setAlignment(Pos.CENTER_LEFT);
        marca.setOnMouseClicked(e -> irPara("inicio"));
        marca.setStyle("-fx-cursor: hand;");

        Avatar av = new Avatar(34);
        Label usuario = Ui.texto("", "header-user");
        Ctx.usuario.addListener((o, a, u) -> preencherUsuario(av, usuario));
        preencherUsuario(av, usuario);
        HBox quem = new HBox(8, av, usuario);
        quem.setAlignment(Pos.CENTER);
        quem.setStyle("-fx-cursor: hand;");
        quem.setOnMouseClicked(e -> irPara("perfil"));

        var novo = Ui.botao("Postar item", "primary", "plus", () -> PostDialog.abrir("perdi"));
        var sair = Ui.botao("Sair", "header", null, Ctx::sair);

        // sino: leva para as mensagens e mostra quantas ainda não foram lidas
        Button sino = new Button();
        sino.getStyleClass().add("bell-btn");
        sino.setGraphic(Icons.de("bell", 20, "icon-white"));
        sino.setOnAction(e -> irPara("mensagens"));
        Label seloSino = ChatHub.selo(0);
        seloSino.setMouseTransparent(true);
        StackPane.setAlignment(seloSino, Pos.TOP_RIGHT);
        StackPane sinoComSelo = new StackPane(sino, seloSino);
        seloNav.setMouseTransparent(true);
        ChatHub.naoLidas.addListener((o, a, n) -> {
            ChatHub.definirSelo(seloSino, n.intValue());
            ChatHub.definirSelo(seloNav, n.intValue());
        });

        HBox barra = new HBox(14, marca, Ui.espaco(), quem, sinoComSelo, sair, novo);
        barra.getStyleClass().add("header-bar");
        barra.setAlignment(Pos.CENTER);

        StackPane.setAlignment(seloNav, Pos.TOP_RIGHT);
        StackPane.setMargin(seloNav, new Insets(4, 2, 0, 0));
        HBox nav = new HBox(4, navInicio, new StackPane(navMensagens, seloNav), navPerfil, navAjustes);
        nav.getStyleClass().add("nav");

        VBox v = new VBox(barra, nav);
        v.getStyleClass().add("header");
        return v;
    }

    private static void preencherUsuario(Avatar av, Label l) {
        var u = Ctx.usuario.get();
        if (u == null) return;
        av.definir(u.nomeCompleto(), u.fotoUrl());
        l.setText(u.nome());
    }

    private static ToggleButton nav(String texto, String icone) {
        ToggleButton b = new ToggleButton(texto);
        b.getStyleClass().add("nav-btn");
        b.setGraphic(Icons.de(icone, 17, "icon-white"));
        return b;
    }

    private Label rodape() {
        Label l = Ui.paragrafo("As publicações ficam salvas com segurança no servidor. Para a devolução ou retirada "
                + "oficial, dirija-se à secretaria ou coordenação da Etec Camargo Aranha.", "footer");
        l.setAlignment(Pos.CENTER);
        l.setMaxWidth(Double.MAX_VALUE);
        l.setTextAlignment(javafx.scene.text.TextAlignment.CENTER);
        return l;
    }
}
