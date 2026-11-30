package com.paodoamanha.jar.controller;

import com.paodoamanha.jar.model.Pedido;
import com.paodoamanha.jar.model.ItemPedido;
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
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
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
        pedido.adicionarItem(new ItemPedido(pedido, produto, 1, produto.getPreco()));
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
    void gerenteDashboardContaPedidosDeCadaStatus() throws Exception {
        criarPedido(StatusPedido.EM_PREPARACAO);
        criarPedido(StatusPedido.SAIU_PARA_ENTREGA);
        criarPedido(StatusPedido.ENTREGUE);
        criarPedido(StatusPedido.CANCELADO);

        mockMvc.perform(get("/api/gerente/dashboard")
                        .header("Authorization", "Bearer " + tokenDe(gerente)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalPedidos").value(5))
                .andExpect(jsonPath("$.pedidosRecebidos").value(1))
                .andExpect(jsonPath("$.pedidosEmPreparacao").value(1))
                .andExpect(jsonPath("$.pedidosSaiuParaEntrega").value(1))
                .andExpect(jsonPath("$.pedidosEntregues").value(1))
                .andExpect(jsonPath("$.pedidosCancelados").value(1));
    }

    @Test
    void gerenteConsultaClienteSemExporEmailOuHashDaSenha() throws Exception {
        mockMvc.perform(get("/api/gerente/pedidos")
                        .header("Authorization", "Bearer " + tokenDe(gerente)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nomeCliente").value("Cliente"))
                .andExpect(jsonPath("$[0].numeroCliente").value("5511999999994"))
                .andExpect(jsonPath("$[0].email").doesNotExist())
                .andExpect(jsonPath("$[0].senhaHash").doesNotExist())
                .andExpect(jsonPath("$[0].itens[0].idProduto").value(produto.getIdProduto()))
                .andExpect(jsonPath("$[0].itens[0].nomeProduto").value("Produto gerente"));

        mockMvc.perform(get("/api/catalogo"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].idProduto").value(produto.getIdProduto()))
                .andExpect(jsonPath("$[0].nome").value("Produto gerente"))
                .andExpect(jsonPath("$[0].disponivelEstoque").value(true));
    }

    @Test
    void clienteNaoConsultaPedidosDoPainelGerencial() throws Exception {
        mockMvc.perform(get("/api/gerente/pedidos")
                        .header("Authorization", "Bearer " + tokenDe(cliente)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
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

        mockMvc.perform(get("/api/gerente/produtos")
                        .header("Authorization", "Bearer " + tokenDe(gerente)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nome").value("Produto gerente"))
                .andExpect(jsonPath("$[0].disponivelEstoque").value(false));

        mockMvc.perform(get("/api/catalogo"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        mockMvc.perform(get("/api/gerente/produtos")
                        .header("Authorization", "Bearer " + tokenDe(cliente)))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/gerente/pedidos/{id}/status", pedido.getIdPedido())
                        .header("Authorization", "Bearer " + tokenDe(gerente))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"EM_PREPARACAO\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EM_PREPARACAO"))
                .andExpect(jsonPath("$.nomeCliente").value("Cliente"))
                .andExpect(jsonPath("$.numeroCliente").value("5511999999994"));
    }

    @ParameterizedTest
    @CsvSource({
            "RECEBIDO, EM_PREPARACAO",
            "RECEBIDO, CANCELADO",
            "EM_PREPARACAO, SAIU_PARA_ENTREGA",
            "EM_PREPARACAO, CANCELADO",
            "SAIU_PARA_ENTREGA, ENTREGUE"
    })
    void gerentePodeAplicarTransicoesValidas(String atual, String novo) throws Exception {
        pedido.setStatus(StatusPedido.valueOf(atual));
        pedidoRepository.save(pedido);

        mockMvc.perform(patch("/api/gerente/pedidos/{id}/status", pedido.getIdPedido())
                        .header("Authorization", "Bearer " + tokenDe(gerente))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"" + novo + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(novo));
    }

    @ParameterizedTest
    @CsvSource({
            "CANCELADO, ENTREGUE",
            "ENTREGUE, RECEBIDO",
            "RECEBIDO, RECEBIDO"
    })
    void gerenteRecebeConflitoAoAplicarTransicaoInvalida(String atual, String novo) throws Exception {
        pedido.setStatus(StatusPedido.valueOf(atual));
        pedidoRepository.save(pedido);

        mockMvc.perform(patch("/api/gerente/pedidos/{id}/status", pedido.getIdPedido())
                        .header("Authorization", "Bearer " + tokenDe(gerente))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"" + novo + "\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.mensagem").value(
                        "Não é possível mudar o pedido de " + atual + " para " + novo + "."));
    }

    @Test
    void gerenteNaoConfirmaEntregaSemCodigo() throws Exception {
        prepararPedidoEmRotaComCodigo("4821");

        mockMvc.perform(patch("/api/gerente/pedidos/{id}/status", pedido.getIdPedido())
                        .header("Authorization", "Bearer " + tokenDe(gerente))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"ENTREGUE\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value("Informe o código de entrega do cliente."));

        assertThat(pedidoRepository.findById(pedido.getIdPedido()).orElseThrow().getStatus())
                .isEqualTo(StatusPedido.SAIU_PARA_ENTREGA);
    }

    @Test
    void gerenteNaoConfirmaEntregaComCodigoIncorreto() throws Exception {
        prepararPedidoEmRotaComCodigo("4821");

        mockMvc.perform(patch("/api/gerente/pedidos/{id}/status", pedido.getIdPedido())
                        .header("Authorization", "Bearer " + tokenDe(gerente))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"ENTREGUE\",\"codigoEntrega\":\"0000\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value("Código de entrega incorreto."));

        assertThat(pedidoRepository.findById(pedido.getIdPedido()).orElseThrow().getStatus())
                .isEqualTo(StatusPedido.SAIU_PARA_ENTREGA);
    }

    @Test
    void gerenteConfirmaEntregaComCodigoCorreto() throws Exception {
        prepararPedidoEmRotaComCodigo("4821");

        mockMvc.perform(patch("/api/gerente/pedidos/{id}/status", pedido.getIdPedido())
                        .header("Authorization", "Bearer " + tokenDe(gerente))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"ENTREGUE\",\"codigoEntrega\":\"4821\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ENTREGUE"));
    }

    @Test
    void gerenteNaoVeOCodigoDeEntrega() throws Exception {
        prepararPedidoEmRotaComCodigo("4821");

        mockMvc.perform(get("/api/gerente/pedidos")
                        .header("Authorization", "Bearer " + tokenDe(gerente)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].codigoEntrega").doesNotExist());
    }

    @Test
    void clienteSoVeOCodigoQuandoPedidoSaiuParaEntrega() throws Exception {
        pedido.setCodigoEntrega("4821");
        pedidoRepository.save(pedido);

        mockMvc.perform(get("/api/pedidos")
                        .header("Authorization", "Bearer " + tokenDe(cliente)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].codigoEntrega").doesNotExist());

        pedido.setStatus(StatusPedido.SAIU_PARA_ENTREGA);
        pedidoRepository.save(pedido);

        mockMvc.perform(get("/api/pedidos")
                        .header("Authorization", "Bearer " + tokenDe(cliente)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].codigoEntrega").value("4821"));
    }

    private void prepararPedidoEmRotaComCodigo(String codigo) {
        pedido.setStatus(StatusPedido.SAIU_PARA_ENTREGA);
        pedido.setCodigoEntrega(codigo);
        pedidoRepository.save(pedido);
    }

    private Pedido criarPedido(StatusPedido status) {
        Pedido novo = new Pedido();
        novo.setUsuario(cliente);
        novo.setDataHora(LocalDateTime.now());
        novo.setStatus(status);
        novo.setFormaPagamento(FormaPagamento.PIX);
        novo.setTaxaEntrega(new BigDecimal("5.00"));
        novo.setValorTotal(new BigDecimal("25.00"));
        novo.setCepEntrega("50000-000");
        novo.setLogradouro("Rua de Teste");
        novo.setNumero("10");
        return pedidoRepository.save(novo);
    }

    private String tokenDe(Usuario usuario) {
        return jwtService.gerarToken(usuario);
    }
}
