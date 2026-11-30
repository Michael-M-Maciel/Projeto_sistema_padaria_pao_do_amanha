package com.paodoamanha.jar.controller;

import com.paodoamanha.jar.model.Usuario;
import com.paodoamanha.jar.repository.PedidoRepository;
import com.paodoamanha.jar.repository.RecuperacaoSenhaTokenRepository;
import com.paodoamanha.jar.repository.UsuarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CadastroIntegrationTest {

    private static final String SENHA = "Senha@123";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PedidoRepository pedidoRepository;

    @Autowired
    private RecuperacaoSenhaTokenRepository recuperacaoSenhaTokenRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void limparUsuarios() {
        recuperacaoSenhaTokenRepository.deleteAll();
        pedidoRepository.deleteAll();
        usuarioRepository.deleteAll();
    }

    private String corpoCadastro(String nome, String email, String senha) {
        return corpoCadastro(nome, email, "5511999999999", senha);
    }

    private String corpoCadastro(String nome, String email, String numero, String senha) {
        return "{\"nome\":\"" + nome + "\",\"email\":\"" + email
                + "\",\"numero\":\"" + numero + "\",\"senha\":\"" + senha + "\"}";
    }

    private void cadastrar(String nome, String email, String senha) throws Exception {
        mockMvc.perform(post("/api/auth/cadastro")
                .contentType(MediaType.APPLICATION_JSON)
                .content(corpoCadastro(nome, email, senha)));
    }

    @Test
    void cadastroValidoRetorna201SemExporSenha() throws Exception {
        mockMvc.perform(post("/api/auth/cadastro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corpoCadastro("Maria", "maria@teste.com", SENHA)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.nome").value("Maria"))
                .andExpect(jsonPath("$.email").value("maria@teste.com"))
                .andExpect(jsonPath("$.perfil").value("CLIENTE"))
                .andExpect(jsonPath("$.senha").doesNotExist())
                .andExpect(jsonPath("$.senhaHash").doesNotExist());
    }

    @Test
    void senhaEhSalvaCriptografada() throws Exception {
        cadastrar("Maria", "maria@teste.com", SENHA);

        Usuario salvo = usuarioRepository.findByEmail("maria@teste.com").orElseThrow();

        assertThat(salvo.getSenhaHash()).isNotEqualTo(SENHA);
        assertThat(passwordEncoder.matches(SENHA, salvo.getSenhaHash())).isTrue();
    }

    @Test
    void emailEhSalvoEmMinusculo() throws Exception {
        mockMvc.perform(post("/api/auth/cadastro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corpoCadastro("Maria", "Maria@Teste.COM", SENHA)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value("maria@teste.com"));
    }

    @Test
    void usuarioCadastradoConsegueFazerLogin() throws Exception {
        cadastrar("Maria", "maria@teste.com", SENHA);

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"maria@teste.com\",\"senha\":\"" + SENHA + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.perfil").value("CLIENTE"));
    }

    @Test
    void emailJaCadastradoRetorna409() throws Exception {
        cadastrar("Maria", "maria@teste.com", SENHA);

        mockMvc.perform(post("/api/auth/cadastro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corpoCadastro("Outra Maria", "MARIA@teste.com", SENHA)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.mensagem").value("Já existe uma conta cadastrada com este e-mail."));

        assertThat(usuarioRepository.count()).isEqualTo(1);
    }

    @Test
    void numeroJaCadastradoRetorna409() throws Exception {
        cadastrar("Maria", "maria@teste.com", SENHA);

        mockMvc.perform(post("/api/auth/cadastro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corpoCadastro("Outra Maria", "outra@teste.com", SENHA)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.mensagem")
                        .value("Já existe uma conta cadastrada com este número de WhatsApp."));
    }

    @Test
    void numeroInvalidoRetorna400() throws Exception {
        mockMvc.perform(post("/api/auth/cadastro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corpoCadastro("Maria", "maria@teste.com", "123", SENHA)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value("Informe o WhatsApp com DDD. Exemplo: (81) 98888-7766."));
    }

    @Test
    void numeroComMascaraEhAceito() throws Exception {
        mockMvc.perform(post("/api/auth/cadastro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corpoCadastro("Maria", "maria@teste.com", "(81) 98888-7766", SENHA)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.numero").value("81988887766"));
    }

    @Test
    void senhaCurtaRetorna400() throws Exception {
        mockMvc.perform(post("/api/auth/cadastro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corpoCadastro("Maria", "maria@teste.com", "123")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value("A senha deve ter entre 8 e 72 caracteres."));

        assertThat(usuarioRepository.count()).isZero();
    }

    @Test
    void emailInvalidoRetorna400() throws Exception {
        mockMvc.perform(post("/api/auth/cadastro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corpoCadastro("Maria", "isso-nao-e-email", SENHA)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value("Informe um e-mail válido."));
    }

    @Test
    void camposVaziosRetornam400() throws Exception {
        mockMvc.perform(post("/api/auth/cadastro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corpoCadastro("", "", "")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").isNotEmpty());

        assertThat(usuarioRepository.count()).isZero();
    }
}
