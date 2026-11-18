package com.paodoamanha.jar.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;
import java.time.ZoneId;

@Configuration
public class HorarioConfig {

    @Bean
    Clock relogioDaAplicacao() {
        return Clock.system(ZoneId.of("America/Recife"));
    }
}
