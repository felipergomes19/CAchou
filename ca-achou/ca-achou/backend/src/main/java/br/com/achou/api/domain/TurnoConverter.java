package br.com.achou.api.domain;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

/**
 * Grava o turno como texto (MANHA, TARDE, NOITE) e, ao ler, aceita valores antigos que não existem mais.
 * O turno INTEGRAL foi removido do projeto: contas que ainda o têm no banco são lidas como "sem turno"
 * (a pessoa escolhe um turno novo ao salvar o perfil), em vez de quebrar o login com erro 500.
 */
@Converter
public class TurnoConverter implements AttributeConverter<Turno, String> {

    @Override
    public String convertToDatabaseColumn(Turno turno) {
        return turno == null ? null : turno.name();
    }

    @Override
    public Turno convertToEntityAttribute(String valor) {
        if (valor == null) return null;
        try {
            return Turno.valueOf(valor);
        } catch (IllegalArgumentException e) {
            return null; // valor legado (ex.: INTEGRAL)
        }
    }
}
