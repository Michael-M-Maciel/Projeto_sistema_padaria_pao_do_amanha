package com.paodoamanha.jar.service;

import org.junit.jupiter.api.Test;

import java.time.LocalTime;

import static org.assertj.core.api.Assertions.assertThat;

class ValidacaoHorarioServiceTest {

    private final ValidacaoHorarioService service = new ValidacaoHorarioService();

    @Test
    void horarioAntesDaAberturaEhRecusado() {
        assertThat(service.isLojaAberta(LocalTime.of(5, 59))).isFalse();
    }

    @Test
    void horarioDeAberturaEhAceito() {
        assertThat(service.isLojaAberta(LocalTime.of(6, 0))).isTrue();
    }

    @Test
    void horarioDeFechamentoEhAceito() {
        assertThat(service.isLojaAberta(LocalTime.of(20, 0))).isTrue();
    }

    @Test
    void horarioDepoisDoFechamentoEhRecusado() {
        assertThat(service.isLojaAberta(LocalTime.of(20, 1))).isFalse();
    }
}
