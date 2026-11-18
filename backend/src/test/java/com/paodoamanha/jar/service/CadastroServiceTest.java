package com.paodoamanha.jar.service;

import com.paodoamanha.jar.dto.CadastroRequestDTO;
import com.paodoamanha.jar.exception.EmailJaCadastradoException;
import com.paodoamanha.jar.model.Usuario;
import com.paodoamanha.jar.model.enums.Perfil;
import com.paodoamanha.jar.repository.UsuarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class CadastroServiceTest {

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private UsuarioRepository usuarioRepository;
    private CadastroService cadastroService;

    @BeforeEach
    void preparar() {
        usuarioRepository = mock(UsuarioRepository.class);
        cadastroService = new CadastroService(usuarioRepository, passwordEncoder);
        when(usuarioRepository.save(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));
    }

    @Test
    void cadastroValidoCriaClienteAtivoComSenhaCriptografada() {
        // ADICIONADO O NÚMERO "5581999999999" AO DTO
        Usuario criado = cadastroService.cadastrar(new CadastroRequestDTO("Maria", "maria@paodoamanha.com", "5581999999999", "Senha@123"));

        assertThat(criado.getPerfil()).isEqualTo(Perfil.CLIENTE);
        assertThat(criado.getAtivo()).isTrue();
        assertThat(criado.getSenhaHash()).isNotEqualTo("Senha@123");
        assertThat(passwordEncoder.matches("Senha@123", criado.getSenhaHash())).isTrue();
    }

    @Test
    void nomeEEmailSaoNormalizados() {
        // ADICIONADO O NÚMERO "5581999999999" AO DTO
        Usuario criado = cadastroService.cadastrar(new CadastroRequestDTO("  Maria Silva ", "  MARIA@paodoamanha.com ", "5581999999999", "Senha@123"));

        assertThat(criado.getNome()).isEqualTo("Maria Silva");
        assertThat(criado.getEmail()).isEqualTo("maria@paodoamanha.com");
    }

    @Test
    void emailJaCadastradoLancaExcecaoSemSalvar() {
        when(usuarioRepository.existsByEmail("maria@paodoamanha.com")).thenReturn(true);

        // ADICIONADO O NÚMERO "5581999999999" AO DTO
        assertThatThrownBy(() -> cadastroService.cadastrar(new CadastroRequestDTO("Maria", "MARIA@paodoamanha.com", "5581999999999", "Senha@123")))
                .isInstanceOf(EmailJaCadastradoException.class);

        verify(usuarioRepository, never()).save(any(Usuario.class));
    }

    @Test
    void conflitoNoBancoViraEmailJaCadastrado() {
        when(usuarioRepository.existsByEmail("maria@paodoamanha.com")).thenReturn(false, true);
        doThrow(new DataIntegrityViolationException("e-mail duplicado")).when(usuarioRepository).save(any(Usuario.class));

        // ADICIONADO O NÚMERO "5581999999999" AO DTO
        assertThatThrownBy(() -> cadastroService.cadastrar(new CadastroRequestDTO("Maria", "maria@paodoamanha.com", "5581999999999", "Senha@123")))
                .isInstanceOf(EmailJaCadastradoException.class);
    }
}