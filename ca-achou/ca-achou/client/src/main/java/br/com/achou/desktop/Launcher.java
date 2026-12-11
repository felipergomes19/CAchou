package br.com.achou.desktop;

/** Ponto de entrada do instalador (jpackage): uma classe que não estende Application deixa o JavaFX subir pelo classpath. */
public final class Launcher {
    private Launcher() {}

    public static void main(String[] args) {
        App.main(args);
    }
}
