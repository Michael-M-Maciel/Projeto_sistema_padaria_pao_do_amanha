package com.paodoamanha.jar.service;

import com.paodoamanha.jar.dto.CriarPedidoDTO;
import com.paodoamanha.jar.dto.ItemPedidoDTO;
import com.paodoamanha.jar.dto.PedidoResponseDTO;
import com.paodoamanha.jar.model.Pedido;
import com.paodoamanha.jar.model.Produto;
import com.paodoamanha.jar.model.Usuario;
import com.paodoamanha.jar.model.enums.FormaPagamento;
import com.paodoamanha.jar.model.enums.Perfil;
import com.paodoamanha.jar.repository.PedidoRepository;
import com.paodoamanha.jar.repository.ProdutoRepository;
import com.paodoamanha.jar.repository.UsuarioRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
@Import(PedidoCaminhoFelizIntegrationTest.TestConfig.class)
class PedidoCaminhoFelizIntegrationTest {

    @Autowired
    private PedidoService pedidoService;

    @Autowired
    private PedidoRepository pedidoRepository;

    @Autowired
    private ProdutoRepository produtoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private Produto produto;
    private Usuario usuario;

    @BeforeEach
    void prepararDados() {
        pedidoRepository.deleteAll();
        produtoRepository.deleteAll();
        usuarioRepository.deleteAll();

        produto = produtoRepository.save(new Produto(
                "Pão de teste", "Produto para teste", new BigDecimal("10.00"), "Pães", true));
        usuario = usuarioRepository.save(new Usuario(
                "Cliente", "cliente@pedido.com", "5511999999993",
                passwordEncoder.encode("Senha@123"), Perfil.CLIENTE));

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(usuario.getEmail(), null, List.of()));
    }

    @AfterEach
    void limparAutenticacao() {
        SecurityContextHolder.clearContext();
    }

    @Test
    @Transactional
    void criaPedidoComTotalTaxaEItensPersistidos() {
        CriarPedidoDTO dto = new CriarPedidoDTO(
                "54410-000",
                "Rua de Teste",
                "10",
                null,
                null,
                FormaPagamento.PIX,
                null,
                List.of(new ItemPedidoDTO(produto.getIdProduto(), 2)));

        PedidoResponseDTO salvo = pedidoService.processarNovoPedido(dto);
        Pedido recarregado = pedidoRepository.findById(salvo.idPedido()).orElseThrow();

        assertThat(recarregado.getUsuario().getIdUsuario()).isEqualTo(usuario.getIdUsuario());
        assertThat(recarregado.getValorTotal()).isEqualByComparingTo("25.00");
        assertThat(recarregado.getTaxaEntrega()).isEqualByComparingTo("5.00");
        assertThat(recarregado.getItens()).hasSize(1);
        assertThat(recarregado.getItens().get(0).getQuantidade()).isEqualTo(2);
    }

    @TestConfiguration
    static class TestConfig {

        @Bean
        @Primary
        Clock horarioDeTeste() {
            return Clock.fixed(
                    Instant.parse("2026-11-18T13:00:00Z"),
                    ZoneId.of("America/Recife"));
        }

        @Bean
        @Primary
        NotificacaoWhatsAppService notificacaoDeTeste() {
            return new NotificacaoWhatsAppService() {
                @Override
                public void avisarNovoPedido(String nomeCliente, String telefone,
                                              String detalhesPedido, String valorTotal) {
                }
            };
        }
    }
}
