package com.paodoamanha.jar.controller;

import com.paodoamanha.jar.model.Pedido;
import com.paodoamanha.jar.model.Usuario;
import com.paodoamanha.jar.model.enums.FormaPagamento;
import com.paodoamanha.jar.model.enums.Perfil;
import com.paodoamanha.jar.model.enums.StatusPedido;
import com.paodoamanha.jar.repository.PedidoRepository;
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
class PedidoAutorizacaoIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private PedidoRepository pedidoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    private Usuario dono;
    private Usuario outroCliente;
    private Pedido pedido;

    @BeforeEach
    void prepararDados() {
        pedidoRepository.deleteAll();
        usuarioRepository.deleteAll();

        String senhaHash = passwordEncoder.encode("Senha@123");
        dono = usuarioRepository.save(new Usuario(
                "Dono", "dono@teste.com", "5511999999991", senhaHash, Perfil.CLIENTE));
        outroCliente = usuarioRepository.save(new Usuario(
                "Outro", "outro@teste.com", "5511999999992", senhaHash, Perfil.CLIENTE));

        pedido = new Pedido();
        pedido.setUsuario(dono);
        pedido.setDataHora(LocalDateTime.now());
        pedido.setStatus(StatusPedido.RECEBIDO);
        pedido.setFormaPagamento(FormaPagamento.PIX);
        pedido.setTaxaEntrega(new BigDecimal("5.00"));
        pedido.setValorTotal(new BigDecimal("20.00"));
        pedido.setCepEntrega("50000-000");
        pedido.setLogradouro("Rua de Teste");
        pedido.setNumero("10");
        pedido = pedidoRepository.save(pedido);
    }

    @Test
    void donoConsegueCancelarPedidoRecebido() throws Exception {
        mockMvc.perform(patch("/api/pedidos/{id}/cancelar", pedido.getIdPedido())
                        .header("Authorization", "Bearer " + tokenDe(dono)))
                .andExpect(status().isNoContent());
    }

    @Test
    void outroClienteNaoConsegueCancelarPedido() throws Exception {
        mockMvc.perform(patch("/api/pedidos/{id}/cancelar", pedido.getIdPedido())
                        .header("Authorization", "Bearer " + tokenDe(outroCliente)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }

    @Test
    void pedidoInexistenteRetorna404() throws Exception {
        mockMvc.perform(patch("/api/pedidos/{id}/cancelar", 999999L)
                        .header("Authorization", "Bearer " + tokenDe(dono))
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void clienteConsultaSomenteOsPropriosPedidos() throws Exception {
        mockMvc.perform(get("/api/pedidos")
                        .header("Authorization", "Bearer " + tokenDe(dono)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].idPedido").value(pedido.getIdPedido()))
                .andExpect(jsonPath("$[0].itens").isArray())
                .andExpect(jsonPath("$[0].usuario").doesNotExist())
                .andExpect(jsonPath("$[0].email").doesNotExist())
                .andExpect(jsonPath("$[0].senhaHash").doesNotExist());
    }

    @Test
    void clienteConsultaSeuPerfilSemExporSenha() throws Exception {
        mockMvc.perform(get("/api/usuarios/me")
                        .header("Authorization", "Bearer " + tokenDe(dono)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("dono@teste.com"))
                .andExpect(jsonPath("$.senha").doesNotExist())
                .andExpect(jsonPath("$.senhaHash").doesNotExist());
    }

    private String tokenDe(Usuario usuario) {
        return jwtService.gerarToken(usuario);
    }
}
