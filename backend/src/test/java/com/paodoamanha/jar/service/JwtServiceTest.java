package com.paodoamanha.jar.service;

import com.paodoamanha.jar.model.Usuario;
import com.paodoamanha.jar.model.enums.Perfil;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private static final String SEGREDO = "segredo-de-teste-com-mais-de-32-caracteres-ok";
    private static final String EMISSOR = "pao-do-amanha";

    private final JwtService jwtService = new JwtService(SEGREDO, 60, EMISSOR);

    private Usuario usuario(Perfil perfil) {
        return new Usuario("Teste", "teste@paodoamanha.com","5581999999999", "hash", perfil);
    }

    @Test
    void tokenValidoRetornaEmailEPerfil() {
        String token = jwtService.gerarToken(usuario(Perfil.CLIENTE));

        Jwt jwt = jwtService.validarToken(token);

        assertThat(jwt.getSubject()).isEqualTo("teste@paodoamanha.com");
        assertThat(jwt.getClaimAsString(JwtService.CLAIM_PERFIL)).isEqualTo("CLIENTE");
    }

    @Test
    void tokenExpiradoELancaExcecao() {
        String token = jwtService.gerarToken(usuario(Perfil.CLIENTE),
                Instant.now().minus(2, ChronoUnit.HOURS));

        assertThatThrownBy(() -> jwtService.validarToken(token)).isInstanceOf(JwtException.class);
    }

    @Test
    void tokenAssinadoComOutroSegredoELancaExcecao() {
        JwtService outro = new JwtService("outro-segredo-de-teste-com-mais-de-32-caracteres", 60, EMISSOR);
        String token = outro.gerarToken(usuario(Perfil.CLIENTE));

        assertThatThrownBy(() -> jwtService.validarToken(token)).isInstanceOf(JwtException.class);
    }

    @Test
    void tokenComPayloadAdulteradoELancaExcecao() {
        String[] cliente = jwtService.gerarToken(usuario(Perfil.CLIENTE)).split("\\.");
        String[] gerente = jwtService.gerarToken(usuario(Perfil.GERENTE)).split("\\.");
        String falsificado = cliente[0] + "." + gerente[1] + "." + cliente[2];

        assertThatThrownBy(() -> jwtService.validarToken(falsificado)).isInstanceOf(JwtException.class);
    }

    @Test
    void tokenMalFormadoELancaExcecao() {
        assertThatThrownBy(() -> jwtService.validarToken("abc")).isInstanceOf(JwtException.class);
    }

    @Test
    void segredoCurtoImpedeCriacaoDoServico() {
        assertThatThrownBy(() -> new JwtService("curto", 60, EMISSOR))
                .isInstanceOf(IllegalStateException.class);
    }
}
