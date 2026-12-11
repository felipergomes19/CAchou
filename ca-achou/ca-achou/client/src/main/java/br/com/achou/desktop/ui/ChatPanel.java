package br.com.achou.desktop.ui;

import br.com.achou.desktop.api.ApiException;
import br.com.achou.desktop.api.Dtos;
import br.com.achou.desktop.util.Async;
import br.com.achou.desktop.util.Fmt;
import br.com.achou.desktop.util.Imagens;
import javafx.animation.Animation;
import javafx.animation.KeyFrame;
import javafx.animation.Timeline;
import javafx.application.Platform;
import javafx.geometry.Insets;
import javafx.geometry.Pos;
import javafx.scene.control.Button;
import javafx.scene.control.Label;
import javafx.scene.control.ScrollPane;
import javafx.scene.control.TextArea;
import javafx.scene.image.ImageView;
import javafx.scene.input.KeyCode;
import javafx.scene.input.KeyEvent;
import javafx.scene.layout.*;
import javafx.scene.shape.Rectangle;
import javafx.util.Duration;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** Uma conversa aberta: cabeçalho (pessoa e item), baloes de mensagem e campo de texto. */
final class ChatPanel extends BorderPane {

    private static final int LIMITE = 500;

    private final long conversaId;
    private final VBox baloes = new VBox(8);
    private final ScrollPane rolagem = new ScrollPane(baloes);
    private final TextArea campo = new TextArea();
    private final Button enviar = Ui.botao("", "primary", "send", null);
    private final Label contador = Ui.texto("", "muted", "small");
    private final Label aviso = Ui.paragrafo("", "chat-notice");
    private final Label vazio = Ui.paragrafo("Nenhuma mensagem ainda. Diga oi e combine como devolver o item.", "muted");
    private final Button voltar = Ui.botao("", "header", "arrow-left", null);
    private final Avatar avatar = new Avatar(42);
    private final Label nome = Ui.texto("", "chat-name");
    private final Label turma = Ui.texto("", "chat-sub");
    private final Label itemTitulo = Ui.texto("", "chat-item-title");
    private final Label itemTag = new Label();
    private final StackPane miniatura = new StackPane();
    private final Timeline relogio;
    private final Set<Long> vistos = new HashSet<>();

    private long ultimoId;
    private boolean buscando;
    private boolean encerrada;

    ChatPanel(long conversaId, String sugestao, Runnable aoVoltar) {
        this.conversaId = conversaId;
        getStyleClass().add("chat-panel");

        voltar.getStyleClass().add("chat-back");
        voltar.setOnAction(e -> aoVoltar.run());
        voltar.setManaged(false);
        voltar.setVisible(false);

        itemTag.getStyleClass().add("tag");
        miniatura.getStyleClass().add("chat-thumb");
        miniatura.setMinSize(38, 38);
        miniatura.setPrefSize(38, 38);
        miniatura.setMaxSize(38, 38);
        Rectangle recorte = new Rectangle(38, 38);
        recorte.setArcWidth(12);
        recorte.setArcHeight(12);
        miniatura.setClip(recorte);

        HBox pessoa = new HBox(12, voltar, avatar, new VBox(1, nome, turma));
        pessoa.setAlignment(Pos.CENTER_LEFT);
        HBox item = new HBox(10, miniatura, itemTitulo, Ui.espaco(), itemTag);
        item.getStyleClass().add("chat-item");
        item.setAlignment(Pos.CENTER_LEFT);
        itemTitulo.setMaxWidth(Double.MAX_VALUE);
        itemTitulo.setMinWidth(0);                      // título longo encolhe com "…"
        itemTag.setMinWidth(Region.USE_PREF_SIZE);      // e a etiqueta PERDI/ACHEI nunca é cortada
        VBox topo = new VBox(10, pessoa, item);
        topo.getStyleClass().add("chat-head");
        setTop(topo);

        baloes.getStyleClass().add("chat-list");
        baloes.setPadding(new Insets(16));
        rolagem.setFitToWidth(true);
        rolagem.setHbarPolicy(ScrollPane.ScrollBarPolicy.NEVER);
        rolagem.getStyleClass().add("page");
        vazio.setVisible(false);
        vazio.setManaged(false);
        vazio.setAlignment(Pos.CENTER);
        vazio.setMaxWidth(Double.MAX_VALUE);
        baloes.getChildren().add(vazio);
        setCenter(rolagem);

        aviso.setManaged(false);
        aviso.setVisible(false);
        campo.setPromptText("Escreva uma mensagem…");
        campo.setWrapText(true);
        campo.setPrefRowCount(2);
        Ui.limitar(campo, LIMITE);
        campo.addEventFilter(KeyEvent.KEY_PRESSED, e -> {
            if (e.getCode() != KeyCode.ENTER) return;
            e.consume();
            if (e.isShiftDown()) campo.insertText(campo.getCaretPosition(), "\n"); // Shift+Enter quebra a linha
            else enviar();                                                          // Enter envia
        });
        campo.textProperty().addListener((o, a, b) -> {
            int n = b == null ? 0 : b.length();
            contador.setText(n >= 400 ? n + "/" + LIMITE : "");
        });
        if (sugestao != null && !sugestao.isBlank()) {
            campo.setText(sugestao);
            Platform.runLater(() -> {
                campo.requestFocus();
                campo.end();
            });
        }
        enviar.getStyleClass().add("chat-send");
        enviar.setOnAction(e -> enviar());
        HBox.setHgrow(campo, Priority.ALWAYS);
        HBox entrada = new HBox(10, campo, new VBox(4, enviar, contador));
        entrada.setAlignment(Pos.BOTTOM_LEFT);
        VBox rodape = new VBox(8, aviso, entrada);
        rodape.getStyleClass().add("chat-input");
        setBottom(rodape);

        relogio = new Timeline(new KeyFrame(Duration.seconds(4), e -> buscar()));
        relogio.setCycleCount(Animation.INDEFINITE);

        Async.run(() -> Ctx.api.conversa(conversaId), this::preencherCabecalho, this::falhou);
        buscar();
        relogio.play();
    }

    // ------------------------------------------------------------ controle

    void mostrarVoltar(boolean mostrar) {
        voltar.setManaged(mostrar);
        voltar.setVisible(mostrar);
    }

    /** Pausa a consulta periódica quando a página não está na tela. */
    void setAtivo(boolean ativo) {
        if (encerrada) return;
        if (ativo) {
            relogio.play();
            buscar();
        } else {
            relogio.pause();
        }
    }

    void parar() {
        relogio.stop();
    }

    /** Busca as mensagens novas agora, sem esperar o próximo ciclo de 4 s (botão "Atualizar"). */
    void atualizar() {
        buscar();
    }

    // ------------------------------------------------------------ dados

    private void preencherCabecalho(Dtos.Conversa c) {
        avatar.definir(c.outro().nomeCompleto(), c.outro().fotoUrl());
        nome.setText(c.outro().nomeCompleto());
        turma.setText(c.outro().turma());
        itemTitulo.setText(c.publicacao().titulo());
        boolean perdi = "perdi".equalsIgnoreCase(c.publicacao().tipo());
        itemTag.setText(perdi ? "PERDI" : "ACHEI");
        itemTag.getStyleClass().removeAll("tag-perdi", "tag-achei");
        itemTag.getStyleClass().add(perdi ? "tag-perdi" : "tag-achei");
        if (c.publicacao().fotoUrl() != null) {
            ImageView iv = new ImageView();
            iv.setFitWidth(38);
            iv.setFitHeight(38);
            iv.setPreserveRatio(false);
            miniatura.getChildren().setAll(iv);
            Imagens.carregar(c.publicacao().fotoUrl(), 120, iv::setImage);
        }
        if (c.publicacao().devolvido()) mostrarAviso("Este item já foi devolvido. A conversa continua disponível.");
    }

    private void buscar() {
        if (buscando || encerrada) return;
        buscando = true;
        long depois = ultimoId;
        Async.run(() -> Ctx.api.mensagens(conversaId, depois), lista -> {
            buscando = false;
            adicionar(lista, depois == 0);
        }, t -> {
            buscando = false;
            falhou(t);
        });
    }

    private void falhou(Throwable t) {
        if (t instanceof ApiException a && (a.status() == 403 || a.status() == 404)) {
            encerrada = true;
            relogio.stop();
            campo.setDisable(true);
            enviar.setDisable(true);
            mostrarAviso("Esta conversa não está mais disponível (a publicação pode ter sido excluída).");
        } else if (t instanceof ApiException a && a.status() == 401) {
            Ctx.erro(t);
        }
        // outras falhas (rede) no polling: tenta de novo no próximo ciclo
    }

    private void enviar() {
        String texto = campo.getText() == null ? "" : campo.getText().trim();
        if (texto.isEmpty() || encerrada || enviar.isDisabled()) return;
        enviar.setDisable(true);
        Async.run(() -> Ctx.api.enviarMensagem(conversaId, texto), m -> {
            campo.clear();
            enviar.setDisable(false);
            adicionar(List.of(m), true);
            campo.requestFocus();
            ChatHub.atualizar();
        }, t -> {
            enviar.setDisable(false);
            Ctx.erro(t);
        });
    }

    private void adicionar(List<Dtos.ChatMensagem> lista, boolean rolar) {
        boolean noFim = rolar || rolagem.getVvalue() > 0.95;
        boolean recebeu = false;
        for (Dtos.ChatMensagem m : lista) {
            if (!vistos.add(m.id())) continue; // já mostrada (envio e consulta periódica podem se cruzar)
            baloes.getChildren().add(balao(m));
            ultimoId = Math.max(ultimoId, m.id());
            if (!m.minha()) recebeu = true;
        }
        boolean semMensagens = vistos.isEmpty();
        vazio.setVisible(semMensagens);
        vazio.setManaged(semMensagens);
        if (recebeu) ChatHub.atualizar(); // ao ler, o servidor zera o contador de não lidas
        if (noFim) Platform.runLater(() -> {
            rolagem.layout();
            rolagem.setVvalue(1.0);
        });
    }

    private void mostrarAviso(String texto) {
        aviso.setText(texto);
        aviso.setVisible(true);
        aviso.setManaged(true);
    }

    private static HBox balao(Dtos.ChatMensagem m) {
        Label texto = Ui.paragrafo(m.texto(), "bubble-text", m.minha() ? "bubble-text-me" : "bubble-text-other");
        Label hora = Ui.texto(Fmt.hora(m.criadoEm()), "bubble-time", m.minha() ? "bubble-time-me" : "bubble-time-other");
        VBox caixa = new VBox(3, texto, hora);
        caixa.getStyleClass().addAll("bubble", m.minha() ? "bubble-me" : "bubble-other");
        caixa.setAlignment(Pos.BOTTOM_RIGHT);
        caixa.setMaxWidth(460);
        HBox linha = new HBox(caixa);
        linha.setAlignment(m.minha() ? Pos.CENTER_RIGHT : Pos.CENTER_LEFT);
        return linha;
    }
}
