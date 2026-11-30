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
import com.paodoamanha.jar.service.JwtService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.List;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(PedidoRegrasNegocioIntegrationTest.TestConfig.class)
@Transactional
class PedidoRegrasNegocioIntegrationTest {

    private static final ZoneId FUSO_RECIFE = ZoneId.of("America/Recife");

    @Autowired
    private PedidoService pedidoService;

    @Autowired
    private ValidacaoHorarioService horarioService;

    @Autowired
    private RelogioTeste relogio;

    @Autowired
    private Clock clock;

    @Autowired
    private PedidoRepository pedidoRepository;

    @Autowired
    private ProdutoRepository produtoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    private Produto produto;
    private Usuario usuario;

    @BeforeEach
    void prepararDados() {
        pedidoRepository.deleteAll();
        produtoRepository.deleteAll();
        usuarioRepository.deleteAll();
        definirHorario(LocalTime.of(10, 0));

        produto = produtoRepository.save(new Produto(
                "Pão de teste", "Produto para teste", new BigDecimal("20.00"), "Pães", true));
        usuario = usuarioRepository.save(new Usuario(
                "Cliente", "cliente-regras@pedido.com", "5511999999996",
                passwordEncoder.encode("Senha@123"), Perfil.CLIENTE));

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(usuario.getEmail(), null, List.of()));
    }

    @AfterEach
    void limparAutenticacao() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void pedidoAsCincoHorasECinquentaENoveRetorna400() throws Exception {
        definirHorario(LocalTime.of(5, 59));

        enviarPedido("PIX", "null", item(produto, 1))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value(
                        "A padaria está fechada. Horário de funcionamento: 06:00 às 20:00."));
    }

    @Test
    void pedidoAsSeisEhAceito() {
        definirHorario(LocalTime.of(6, 0));

        assertThat(criarPedido(FormaPagamento.PIX, null, item(produto, 1)).status())
                .isEqualTo(com.paodoamanha.jar.model.enums.StatusPedido.RECEBIDO);
    }

    @Test
    void pedidoAsVinteHorasEhAceito() {
        definirHorario(LocalTime.of(20, 0));

        assertThat(criarPedido(FormaPagamento.PIX, null, item(produto, 1)).idPedido())
                .isNotNull();
    }

    @Test
    void pedidoAsVinteHorasEUmMinutoEhRecusado() {
        definirHorario(LocalTime.of(20, 1));

        assertThatThrownBy(() -> criarPedido(FormaPagamento.PIX, null, item(produto, 1)))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("padaria está fechada");
    }

    @Test
    void horarioDaAplicacaoUsaFusoDeRecife() {
        assertThat(clock.getZone()).isEqualTo(FUSO_RECIFE);
        assertThat(horarioService.isLojaAberta(LocalTime.of(6, 0))).isTrue();
    }

    @Test
    void pedidoForaDaAreaDeEntregaRetorna400() throws Exception {
        enviarPedido("PIX", "null", item(produto, 1), "50000-000")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value(CoberturaCepService.MENSAGEM_FORA_DA_AREA));
    }

    @Test
    void pedidoAbaixoDeQuinzeReaisRetorna400() throws Exception {
        produto.setPreco(new BigDecimal("14.99"));

        enviarPedido("PIX", "null", item(produto, 1))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value(
                        "O valor mínimo em produtos deve ser de R$ 15,00."));
    }

    @Test
    void pedidoComSubtotalDeQuinzeReaisEhAceitoSemSomarTaxaAoMinimo() {
        produto.setPreco(new BigDecimal("15.00"));

        PedidoResponseDTO pedido = criarPedido(FormaPagamento.PIX, null, item(produto, 1));

        assertThat(pedido.taxaEntrega()).isEqualByComparingTo("5.00");
        assertThat(pedido.valorTotal()).isEqualByComparingTo("20.00");
    }

    @Test
    void dinheiroComTrocoMenorQueTotalRetorna400() throws Exception {
        enviarPedido("DINHEIRO", "24.99", item(produto, 1))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value(
                        "Para pagamentos em dinheiro, o valor do troco informado deve ser maior ou igual ao total do pedido (R$ 25.00)."));
    }

    @Test
    void dinheiroSemTrocoEhRecusado() {
        assertThatThrownBy(() -> criarPedido(FormaPagamento.DINHEIRO, null, item(produto, 1)))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("troco informado");
    }

    @Test
    void dinheiroComTrocoIgualAoTotalEhAceito() {
        PedidoResponseDTO pedido = criarPedido(
                FormaPagamento.DINHEIRO, new BigDecimal("25.00"), item(produto, 1));

        assertThat(pedido.trocoPara()).isEqualByComparingTo("25.00");
    }

    @Test
    void outrasFormasDePagamentoIgnoramTrocoInformado() {
        for (FormaPagamento forma : List.of(
                FormaPagamento.PIX, FormaPagamento.CREDITO, FormaPagamento.DEBITO)) {
            PedidoResponseDTO pedido = criarPedido(
                    forma, new BigDecimal("100.00"), item(produto, 1));
            assertThat(pedido.trocoPara()).isNull();
        }
    }

    @Test
    void produtoIndisponivelEhRecusado() {
        produto.setDisponivelEstoque(false);

        assertThatThrownBy(() -> criarPedido(FormaPagamento.PIX, null, item(produto, 1)))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("indisponível");
    }

    @Test
    void disponibilidadeNulaEhTratadaComoIndisponivel() {
        produto.setDisponivelEstoque(null);

        assertThatThrownBy(() -> criarPedido(FormaPagamento.PIX, null, item(produto, 1)))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("indisponível");
    }

    @Test
    void produtoInexistenteEhRecusado() {
        assertThatThrownBy(() -> criarPedido(
                FormaPagamento.PIX, null, new ItemPedidoDTO(999999L, 1)))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Produto não encontrado");
    }

    @Test
    void itensRepetidosDoMesmoProdutoSaoSomadosEmUmaLinha() {
        PedidoResponseDTO pedido = criarPedido(
                FormaPagamento.PIX, null, item(produto, 1), item(produto, 2));

        assertThat(pedido.itens()).hasSize(1);
        assertThat(pedido.itens().get(0).quantidade()).isEqualTo(3);
        assertThat(pedido.valorTotal()).isEqualByComparingTo("65.00");
    }

    private PedidoResponseDTO criarPedido(
            FormaPagamento forma, BigDecimal troco, ItemPedidoDTO... itens) {
        return pedidoService.processarNovoPedido(new CriarPedidoDTO(
                "54410-000",
                "Rua de Teste",
                "10",
                null,
                null,
                forma,
                troco,
                List.of(itens)));
    }

    private ItemPedidoDTO item(Produto produto, int quantidade) {
        return new ItemPedidoDTO(produto.getIdProduto(), quantidade);
    }

    private org.springframework.test.web.servlet.ResultActions enviarPedido(
            String formaPagamento, String troco, ItemPedidoDTO item) throws Exception {
        return enviarPedido(formaPagamento, troco, item, "54410-000");
    }

    private org.springframework.test.web.servlet.ResultActions enviarPedido(
            String formaPagamento, String troco, ItemPedidoDTO item, String cep) throws Exception {
        String conteudo = """
                {
                  "cepEntrega": "%s",
                  "logradouro": "Rua de Teste",
                  "numero": "10",
                  "formaPagamento": "%s",
                  "trocoPara": %s,
                  "itens": [{"idProduto": %d, "quantidade": %d}]
                }
                """.formatted(cep, formaPagamento, troco, item.idProduto(), item.quantidade());

        return mockMvc.perform(post("/api/pedidos")
                .header("Authorization", "Bearer " + jwtService.gerarToken(usuario))
                .contentType(MediaType.APPLICATION_JSON)
                .content(conteudo));
    }

    private void definirHorario(LocalTime horario) {
        relogio.setInstant(ZonedDateTime.of(LocalDate.of(2026, 11, 18), horario, FUSO_RECIFE).toInstant());
    }

    @TestConfiguration
    static class TestConfig {

        @Bean
        @Primary
        RelogioTeste relogioDeTeste() {
            return new RelogioTeste();
        }

        @Bean
        @Primary
        NotificacaoWhatsAppService notificacaoDeTeste() {
            return new NotificacaoWhatsAppService() {
                @Override
                public void avisarNovoPedido(
                        String nomeCliente, String telefone, String detalhesPedido, String valorTotal) {
                }
            };
        }
    }

    static class RelogioTeste extends Clock {
        private final AtomicReference<Instant> instante =
                new AtomicReference<>(Instant.parse("2026-11-18T13:00:00Z"));

        void setInstant(Instant novoInstante) {
            instante.set(novoInstante);
        }

        @Override
        public ZoneId getZone() {
            return FUSO_RECIFE;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return Clock.fixed(instant(), zone);
        }

        @Override
        public Instant instant() {
            return instante.get();
        }
    }
}
