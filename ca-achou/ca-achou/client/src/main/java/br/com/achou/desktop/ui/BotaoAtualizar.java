package br.com.achou.desktop.ui;

import javafx.animation.Animation;
import javafx.animation.Interpolator;
import javafx.animation.PauseTransition;
import javafx.animation.RotateTransition;
import javafx.scene.control.Button;
import javafx.scene.control.Tooltip;
import javafx.scene.layout.Pane;
import javafx.util.Duration;

import java.util.function.Consumer;

/**
 * Botão "Atualizar" da barra de navegação. Existe só no cliente desktop: no celular (Expo) a lista se atualiza
 * puxando para baixo.
 * <p>
 * Ao clicar, o ícone gira enquanto a {@link Acao} roda. A ação recebe um callback "terminei(deuCerto)" e o chama
 * quando acabar. O giro dura pelo menos 0,7 s (para o clique não parecer ignorado quando o servidor responde
 * rápido) e há um limite de 35 s, para o botão nunca ficar preso se alguma resposta não chegar.
 */
final class BotaoAtualizar extends Button {

    /** O que atualizar. Chame {@code terminei.accept(true)} ao concluir, ou {@code accept(false)} se falhou. */
    @FunctionalInterface
    interface Acao {
        void executar(Consumer<Boolean> terminei);
    }

    private static final long GIRO_MINIMO_MS = 700;
    private static final int LIMITE_SEGUNDOS = 35; // maior que o tempo máximo de uma chamada à API (8 s + 20 s)

    private final Pane icone = Icons.de("refresh", 14, "icon-white");
    private final RotateTransition giro = new RotateTransition(Duration.millis(900), icone);
    private final PauseTransition limite = new PauseTransition(Duration.seconds(LIMITE_SEGUNDOS));
    private final Acao acao;

    private boolean ocupado;
    private boolean encerrando;
    private int rodada;   // identifica cada clique: resposta atrasada de um clique antigo é ignorada
    private long inicio;  // System.nanoTime() do clique atual

    BotaoAtualizar(Acao acao) {
        super("Atualizar");
        this.acao = acao;
        getStyleClass().addAll("btn", "btn-header", "btn-small");
        setGraphic(icone);
        setGraphicTextGap(8);
        setTooltip(new Tooltip("Atualizar publicações, mensagens e perfil"));

        giro.setByAngle(360);
        giro.setInterpolator(Interpolator.LINEAR);
        giro.setCycleCount(Animation.INDEFINITE);
        limite.setOnFinished(e -> encerrar(false, rodada));
        setOnAction(e -> iniciar());
    }

    private void iniciar() {
        if (ocupado) return; // já está atualizando: o segundo clique não faz nada
        ocupado = true;
        int minha = ++rodada;
        inicio = System.nanoTime();
        icone.setRotate(0);
        giro.playFromStart();
        limite.playFromStart();
        acao.executar(deuCerto -> encerrar(deuCerto, minha));
    }

    /** Sempre chamado na thread da interface (as respostas da API chegam via Platform.runLater). */
    private void encerrar(boolean deuCerto, int daRodada) {
        if (!ocupado || encerrando || daRodada != rodada) return;
        encerrando = true;
        limite.stop();
        long passouMs = (System.nanoTime() - inicio) / 1_000_000;
        PauseTransition espera = new PauseTransition(Duration.millis(Math.max(1, GIRO_MINIMO_MS - passouMs)));
        espera.setOnFinished(e -> {
            giro.stop();
            icone.setRotate(0);
            ocupado = false;
            encerrando = false;
            if (deuCerto) Ctx.toast("Tudo atualizado.");
        });
        espera.play();
    }
}
