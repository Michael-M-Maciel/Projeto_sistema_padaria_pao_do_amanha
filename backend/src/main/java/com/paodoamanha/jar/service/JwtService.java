package com.paodoamanha.jar.service;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import com.paodoamanha.jar.model.Usuario;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class JwtService {

    public static final String CLAIM_PERFIL = "perfil";
    private static final int TAMANHO_MINIMO_SEGREDO = 32;

    private final JwtEncoder encoder;
    private final JwtDecoder decoder;
    private final String emissor;
    private final long expiracaoMinutos;

    public JwtService(@Value("${app.jwt.secret:}") String segredo,
                      @Value("${app.jwt.expiracao-minutos}") long expiracaoMinutos,
                      @Value("${app.jwt.emissor}") String emissor) {
        byte[] bytes = segredo.getBytes(StandardCharsets.UTF_8);
        if (bytes.length < TAMANHO_MINIMO_SEGREDO) {
            throw new IllegalStateException("JWT_SECRET não definido ou com menos de 32 caracteres.");
        }

        SecretKey chave = new SecretKeySpec(bytes, "HmacSHA256");
        this.encoder = new NimbusJwtEncoder(new ImmutableSecret<>(chave));

        NimbusJwtDecoder nimbusDecoder = NimbusJwtDecoder.withSecretKey(chave)
                .macAlgorithm(MacAlgorithm.HS256)
                .build();
        nimbusDecoder.setJwtValidator(JwtValidators.createDefaultWithIssuer(emissor));
        this.decoder = nimbusDecoder;

        this.emissor = emissor;
        this.expiracaoMinutos = expiracaoMinutos;
    }

    public String gerarToken(Usuario usuario) {
        return gerarToken(usuario, Instant.now());
    }

    /**
     * Gera o token considerando {@code emitidoEm} como o instante de emissão.
     * Permite emitir tokens no passado (por exemplo, para testar tokens expirados),
     * já que o Spring exige que a expiração seja posterior à emissão.
     */
    public String gerarToken(Usuario usuario, Instant emitidoEm) {
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(emissor)
                .subject(usuario.getEmail())
                .issuedAt(emitidoEm)
                .expiresAt(emitidoEm.plus(expiracaoMinutos, ChronoUnit.MINUTES))
                .claim(CLAIM_PERFIL, usuario.getPerfil().name())
                .build();

        JwsHeader cabecalho = JwsHeader.with(MacAlgorithm.HS256).build();
        return encoder.encode(JwtEncoderParameters.from(cabecalho, claims)).getTokenValue();
    }

    public Jwt validarToken(String token) {
        return decoder.decode(token);
    }

    public long getExpiracaoSegundos() {
        return expiracaoMinutos * 60;
    }
}
