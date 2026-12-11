package br.com.achou.desktop.util;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

public final class Fmt {

    private static final DateTimeFormatter DATA =
            DateTimeFormatter.ofPattern("dd/MM/yyyy", new Locale("pt", "BR")).withZone(ZoneId.systemDefault());

    private static final DateTimeFormatter HORA = DateTimeFormatter.ofPattern("HH:mm").withZone(ZoneId.systemDefault());
    private static final DateTimeFormatter DIA_HORA = DateTimeFormatter.ofPattern("dd/MM HH:mm").withZone(ZoneId.systemDefault());
    private static final DateTimeFormatter DIA = DateTimeFormatter.ofPattern("dd/MM").withZone(ZoneId.systemDefault());

    private Fmt() {}

    private static boolean hoje(Instant t) {
        return LocalDate.ofInstant(t, ZoneId.systemDefault()).equals(LocalDate.now());
    }

    /** "14:05" se foi hoje; senão "07/12 14:05" (usado nos balões do chat). */
    public static String hora(Instant t) {
        if (t == null) return "";
        return (hoje(t) ? HORA : DIA_HORA).format(t);
    }

    /** "14:05" se foi hoje; senão "07/12" (usado na lista de conversas). */
    public static String curta(Instant t) {
        if (t == null) return "";
        return (hoje(t) ? HORA : DIA).format(t);
    }

    public static String ago(Instant t) {
        if (t == null) return "";
        long min = Math.max(0, Duration.between(t, Instant.now()).toMinutes());
        if (min < 1) return "agora mesmo";
        if (min < 60) return "há " + min + " min";
        long h = min / 60;
        if (h < 24) return "há " + h + " h";
        return "há " + (h / 24) + " d";
    }

    public static String data(Instant t) {
        return t == null ? "recente" : DATA.format(t);
    }
}
