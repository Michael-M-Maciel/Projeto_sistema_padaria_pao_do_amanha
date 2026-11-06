package com.paodoamanha.jar.service;

import com.paodoamanha.jar.exception.CredenciaisInvalidasException;
import com.paodoamanha.jar.model.Usuario;
import com.paodoamanha.jar.model.enums.Perfil;
import com.paodoamanha.jar.repository.UsuarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class AuthServiceTest {

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private UsuarioRepository usuarioRepository;
    private AuthService authService;
    private Usuario usuario;

    @BeforeEach
    void preparar() {
        usuarioRepository = mock(UsuarioRepository.class);
        authService = new AuthService(usuarioRepository, passwordEncoder, mock(JwtService.class));
        
        // ADICIONADO O NÚMERO "5581999999999" AQUI NO CONSTRUTOR DO USUÁRIO
        usuario = new Usuario("Maria", "maria@paodoamanha.com", "5581999999999", passwordEncoder.encode("Senha@123"), Perfil.CLIENTE);
        
        when(usuarioRepository.findByEmail("maria@paodoamanha.com")).thenReturn(Optional.of(usuario));
    }

    @Test
    void credenciaisValidasRetornamUsuario() {
        Usuario autenticado = authService.autenticar("maria@paodoamanha.com", "Senha@123");

        assertThat(autenticado).isSameAs(usuario);
    }

    @Test
    void emailEmMaiusculoENormalizado() {
        Usuario autenticado = authService.autenticar("  MARIA@paodoamanha.com ", "Senha@123");

        assertThat(autenticado).isSameAs(usuario);
    }

    @Test
    void senhaIncorretaLancaExcecao() {
        assertThatThrownBy(() -> authService.autenticar("maria@paodoamanha.com", "errada"))
                .isInstanceOf(CredenciaisInvalidasException.class);
    }

    @Test
    void usuarioInexistenteLancaExcecao() {
        when(usuarioRepository.findByEmail("ninguem@paodoamanha.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> authService.autenticar("ninguem@paodoamanha.com", "Senha@123"))
                .isInstanceOf(CredenciaisInvalidasException.class);
    }

    @Test
    void usuarioInativoLancaExcecao() {
        usuario.setAtivo(false);

        assertThatThrownBy(() -> authService.autenticar("maria@paodoamanha.com", "Senha@123"))
                .isInstanceOf(CredenciaisInvalidasException.class);
    }
}