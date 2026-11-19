package com.paodoamanha.jar.service;

import com.paodoamanha.jar.dto.RedefinirSenhaDTO;
import com.paodoamanha.jar.dto.SolicitarRecuperacaoDTO;
import com.paodoamanha.jar.model.RecuperacaoSenhaToken;
import com.paodoamanha.jar.model.Usuario;
import com.paodoamanha.jar.model.enums.Perfil;
import com.paodoamanha.jar.repository.RecuperacaoSenhaTokenRepository;
import com.paodoamanha.jar.repository.UsuarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class RecuperacaoSenhaServiceTest {

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private UsuarioRepository usuarioRepository;
    private RecuperacaoSenhaTokenRepository tokenRepository;
    private NotificacaoWhatsAppService notificacaoService;
    private RecuperacaoSenhaService service;
    private Usuario usuario;
    private LocalDateTime agora;

    @BeforeEach
    void preparar() {
        usuarioRepository = mock(UsuarioRepository.class);
        tokenRepository = mock(RecuperacaoSenhaTokenRepository.class);
        notificacaoService = mock(NotificacaoWhatsAppService.class);
        Clock clock = Clock.fixed(Instant.parse("2026-11-18T13:00:00Z"), ZoneId.of("America/Recife"));
        agora = LocalDateTime.now(clock);
        service = new RecuperacaoSenhaService(
                usuarioRepository, tokenRepository, passwordEncoder, notificacaoService, clock);
        usuario = new Usuario("Maria", "maria@teste.com", "5511999999999",
                passwordEncoder.encode("Senha@123"), Perfil.CLIENTE);
        when(tokenRepository.save(any(RecuperacaoSenhaToken.class)))
                .thenAnswer(invocacao -> invocacao.getArgument(0));
    }

    @Test
    void solicitacaoDeEmailInexistenteNaoRevelaCadastro() {
        when(usuarioRepository.findByEmail("ninguem@teste.com")).thenReturn(Optional.empty());

        String mensagem = service.solicitar(new SolicitarRecuperacaoDTO("ninguem@teste.com"));

        assertThat(mensagem).contains("Se o e-mail estiver cadastrado");
        verify(tokenRepository, never()).save(any());
        verifyNoInteractions(notificacaoService);
    }

    @Test
    void redefinicaoUsaTokenUmaVezEAtualizaSenha() {
        RecuperacaoSenhaToken token = new RecuperacaoSenhaToken(
                RecuperacaoSenhaService.hash("token-valido"), usuario, agora.plusMinutes(30));
        when(tokenRepository.findByTokenHashAndUsadoFalse(RecuperacaoSenhaService.hash("token-valido")))
                .thenReturn(Optional.of(token));

        service.redefinir(new RedefinirSenhaDTO("token-valido", "NovaSenha@123"));

        assertThat(token.isUsado()).isTrue();
        assertThat(passwordEncoder.matches("NovaSenha@123", usuario.getSenhaHash())).isTrue();
        verify(tokenRepository).save(token);
        verify(usuarioRepository).save(usuario);
    }

    @Test
    void tokenExpiradoNaoPodeSerUsado() {
        RecuperacaoSenhaToken token = new RecuperacaoSenhaToken(
                RecuperacaoSenhaService.hash("token-expirado"), usuario, agora.minusMinutes(1));
        when(tokenRepository.findByTokenHashAndUsadoFalse(RecuperacaoSenhaService.hash("token-expirado")))
                .thenReturn(Optional.of(token));

        assertThatThrownBy(() -> service.redefinir(
                new RedefinirSenhaDTO("token-expirado", "NovaSenha@123")))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("Token de recuperação inválido ou expirado.");

        verify(usuarioRepository, never()).save(any());
    }
}
