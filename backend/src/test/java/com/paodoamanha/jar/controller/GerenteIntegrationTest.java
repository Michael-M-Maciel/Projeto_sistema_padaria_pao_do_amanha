package com.paodoamanha.jar.controller;

import com.paodoamanha.jar.model.Pedido;
import com.paodoamanha.jar.model.Produto;
import com.paodoamanha.jar.model.Usuario;
import com.paodoamanha.jar.model.enums.FormaPagamento;
import com.paodoamanha.jar.model.enums.Perfil;
import com.paodoamanha.jar.model.enums.StatusPedido;
import com.paodoamanha.jar.repository.PedidoRepository;
import com.paodoamanha.jar.repository.ProdutoRepository;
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

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class GerenteIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PedidoRepository pedidoRepository;

    @Autowired
    private ProdutoRepository produtoRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    private Usuario cliente;
    private Usuario gerente;
    private Produto produto;
    private Pedido pedido;

    @BeforeEach
    void prepararDados() {
        pedidoRepository.deleteAll();
        produtoRepository.deleteAll();
        usuarioRepository.deleteAll();

        String senhaHash = passwordEncoder.encode("Senha@123");
        cliente = usuarioRepository.save(new Usuario(
                "Cliente", "cliente@gerente-teste.com", "5511999999994", senhaHash, Perfil.CLIENTE));
        gerente = usuarioRepository.save(new Usuario(
                "Gerente", "gerente@gerente-teste.com", "5511999999995", senhaHash, Perfil.GERENTE));

        produto = produtoRepository.save(new Produto(
                "Produto gerente", "Produto para teste", new BigDecimal("20.00"), "Pães", true));

        pedido = new Pedido();
        pedido.setUsuario(cliente);
        pedido.setDataHora(LocalDateTime.now());
        pedido.setStatus(StatusPedido.RECEBIDO);
        pedido.setFormaPagamento(FormaPagamento.PIX);
        pedido.setTaxaEntrega(new BigDecimal("5.00"));
        pedido.setValorTotal(new BigDecimal("25.00"));
        pedido.setCepEntrega("50000-000");
        pedido.setLogradouro("Rua de Teste");
        pedido.setNumero("10");
        pedido = pedidoRepository.save(pedido);
    }

    @Test
    void gerenteConsultaDashboard() throws Exception {
        mockMvc.perform(get("/api/gerente/dashboard")
                        .header("Authorization", "Bearer " + tokenDe(gerente)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalPedidos").value(1))
                .andExpect(jsonPath("$.pedidosRecebidos").value(1));
    }

    @Test
    void clienteNaoAcessaDashboard() throws Exception {
        mockMvc.perform(get("/api/gerente/dashboard")
                        .header("Authorization", "Bearer " + tokenDe(cliente)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }

    @Test
    void dashboardSemTokenRetorna401() throws Exception {
        mockMvc.perform(get("/api/gerente/dashboard"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void gerenteAtualizaEstoqueEStatus() throws Exception {
        mockMvc.perform(patch("/api/gerente/produtos/{id}/estoque", produto.getIdProduto())
                        .header("Authorization", "Bearer " + tokenDe(gerente))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"disponivel\":false}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.disponivelEstoque").value(false));

        mockMvc.perform(patch("/api/gerente/pedidos/{id}/status", pedido.getIdPedido())
                        .header("Authorization", "Bearer " + tokenDe(gerente))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"EM_PREPARACAO\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EM_PREPARACAO"));
    }

    private String tokenDe(Usuario usuario) {
        return jwtService.gerarToken(usuario);
    }
}
