package com.paodoamanha.jar.controller;

import com.paodoamanha.jar.model.Usuario;
import com.paodoamanha.jar.model.enums.Perfil;
import com.paodoamanha.jar.repository.UsuarioRepository;
import com.paodoamanha.jar.service.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthIntegrationTest {

    private static final String SENHA = "Senha@123";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @BeforeEach
    void criarUsuarios() {
        usuarioRepository.deleteAll();
        String hash = passwordEncoder.encode(SENHA);
        usuarioRepository.save(new Usuario("Cliente", "cliente@teste.com", "5581999999999", hash, Perfil.CLIENTE));
        usuarioRepository.save(new Usuario("Gerente", "gerente@teste.com", "5581888888888", hash, Perfil.GERENTE));
    }

    private String corpoLogin(String email, String senha) {
        return "{\"email\":\"" + email + "\",\"senha\":\"" + senha + "\"}";
    }

    private String tokenDe(String email) {
        return jwtService.gerarToken(usuarioRepository.findByEmail(email).orElseThrow());
    }

    @Test
    void loginValidoRetornaTokenSemExporSenha() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corpoLogin("cliente@teste.com", SENHA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.tipo").value("Bearer"))
                .andExpect(jsonPath("$.perfil").value("CLIENTE"))
                .andExpect(jsonPath("$.senha").doesNotExist())
                .andExpect(jsonPath("$.senhaHash").doesNotExist());
    }

    @Test
    void senhaIncorretaRetorna401() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corpoLogin("cliente@teste.com", "errada")))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.mensagem").value("E-mail ou senha inválidos."));
    }

    @Test
    void usuarioInexistenteRetornaMesmaMensagemDaSenhaIncorreta() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corpoLogin("ninguem@teste.com", SENHA)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.mensagem").value("E-mail ou senha inválidos."));
    }

    @Test
    void corpoInvalidoRetorna400() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corpoLogin("", "")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void catalogoContinuaPublico() throws Exception {
        mockMvc.perform(get("/api/catalogo")).andExpect(status().isOk());
    }

    @Test
    void rotaProtegidaSemTokenRetorna401() throws Exception {
        mockMvc.perform(get("/api/rota-protegida"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void tokenValidoPassaPelaSeguranca() throws Exception {
        mockMvc.perform(get("/api/rota-protegida")
                        .header("Authorization", "Bearer " + tokenDe("cliente@teste.com")))
                .andExpect(status().isNotFound());
    }

    @Test
    void tokenInvalidoRetorna401() throws Exception {
        mockMvc.perform(get("/api/rota-protegida")
                        .header("Authorization", "Bearer token-invalido"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void tokenExpiradoRetorna401() throws Exception {
        String token = jwtService.gerarToken(
                usuarioRepository.findByEmail("cliente@teste.com").orElseThrow(),
                Instant.now().minus(2, ChronoUnit.HOURS));

        mockMvc.perform(get("/api/rota-protegida")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void perfilSemPermissaoRetorna403() throws Exception {
        mockMvc.perform(post("/api/pedidos")
                        .header("Authorization", "Bearer " + tokenDe("gerente@teste.com"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }

    @Test
    void criarPedidoSemTokenRetorna401() throws Exception {
        mockMvc.perform(post("/api/pedidos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isUnauthorized());
    }
}
