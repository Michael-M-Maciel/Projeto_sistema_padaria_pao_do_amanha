package com.paodoamanha.jar.config;

import org.junit.jupiter.api.Test;

import java.time.ZoneId;

import static org.assertj.core.api.Assertions.assertThat;

class HorarioConfigTest {

    @Test
    void relogioDaAplicacaoUsaFusoDeRecife() {
        assertThat(new HorarioConfig().relogioDaAplicacao().getZone())
                .isEqualTo(ZoneId.of("America/Recife"));
    }
}
