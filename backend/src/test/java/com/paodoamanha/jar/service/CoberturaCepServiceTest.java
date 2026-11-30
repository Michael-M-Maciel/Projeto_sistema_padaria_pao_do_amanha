package com.paodoamanha.jar.service;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class CoberturaCepServiceTest {

    private final CoberturaCepService cobertura = new CoberturaCepService();

    @Test
    void aceitaCepsDeJaboataoDosGuararapes() {
        assertThat(cobertura.atende("54000-000")).isTrue();
        assertThat(cobertura.atende("54410-000")).isTrue();
        assertThat(cobertura.atende("54499999")).isTrue();
    }

    @Test
    void recusaCepForaDaCidadeOuIncompleto() {
        assertThat(cobertura.atende("50000-000")).isFalse();
        assertThat(cobertura.atende("54500-000")).isFalse();
        assertThat(cobertura.atende("123")).isFalse();
        assertThat(cobertura.atende(null)).isFalse();
    }
}
