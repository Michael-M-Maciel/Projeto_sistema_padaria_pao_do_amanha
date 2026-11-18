package com.paodoamanha.jar.service;

import com.paodoamanha.jar.dto.CriarPedidoDTO;
import com.paodoamanha.jar.dto.ItemPedidoDTO;
import com.paodoamanha.jar.exception.PedidoNaoEncontradoException;
import com.paodoamanha.jar.exception.PedidoNaoPertenceAoUsuarioException;
import com.paodoamanha.jar.model.ItemPedido;
import com.paodoamanha.jar.model.Pedido;
import com.paodoamanha.jar.model.Produto;
import com.paodoamanha.jar.model.Usuario;
import com.paodoamanha.jar.model.enums.FormaPagamento;
import com.paodoamanha.jar.model.enums.StatusPedido;
import com.paodoamanha.jar.repository.PedidoRepository;
import com.paodoamanha.jar.repository.ProdutoRepository;
import com.paodoamanha.jar.repository.UsuarioRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Service
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final ProdutoRepository produtoRepository;
    private final ValidacaoHorarioService horarioService;
    private final NotificacaoWhatsAppService notificacaoService;
    private final Clock clock;
    
    // 1. Injetamos o repositório de usuários para buscar os dados reais
    private final UsuarioRepository usuarioRepository;

    private static final BigDecimal TAXA_ENTREGA = new BigDecimal("5.00");
    private static final BigDecimal VALOR_MINIMO_SUBTOTAL = new BigDecimal("15.00");

    public PedidoService(PedidoRepository pedidoRepository, 
                         ProdutoRepository produtoRepository, 
                         ValidacaoHorarioService horarioService, 
                         NotificacaoWhatsAppService notificacaoService,
                         UsuarioRepository usuarioRepository,
                         Clock clock) {
        this.pedidoRepository = pedidoRepository;
        this.produtoRepository = produtoRepository;
        this.horarioService = horarioService;
        this.notificacaoService = notificacaoService;
        this.usuarioRepository = usuarioRepository;
        this.clock = clock;
    }

    @Transactional
    public Pedido processarNovoPedido(CriarPedidoDTO dto) {
        if (!horarioService.isLojaAberta(LocalTime.now(clock))) {
            throw new IllegalArgumentException("A padaria está fechada. Horário de funcionamento: 06:00 às 20:00.");
        }

        // 2. Capturamos o usuário autenticado através do JWT atual
        String emailLogado = SecurityContextHolder.getContext().getAuthentication().getName();
        Usuario usuario = usuarioRepository.findByEmail(emailLogado)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado."));

        Pedido pedido = new Pedido();
        pedido.setDataHora(LocalDateTime.now(clock));
        pedido.setUsuario(usuario);
        pedido.setStatus(StatusPedido.RECEBIDO); 
        pedido.setCepEntrega(dto.cepEntrega());
        pedido.setLogradouro(dto.logradouro());
        pedido.setNumero(dto.numero()); // Aqui é o número da residência (endereço)
        pedido.setComplemento(dto.complemento());
        pedido.setPontoReferencia(dto.pontoReferencia());
        pedido.setFormaPagamento(dto.formaPagamento());
        pedido.setTaxaEntrega(TAXA_ENTREGA); 

        BigDecimal subtotal = BigDecimal.ZERO;
        StringBuilder detalhesPedidoStr = new StringBuilder();

        for (ItemPedidoDTO itemDto : dto.itens()) {
            Produto produto = produtoRepository.findById(itemDto.idProduto())
                    .orElseThrow(() -> new IllegalArgumentException("Produto não encontrado: " + itemDto.idProduto()));

            if (!produto.getDisponivelEstoque()) {
                throw new IllegalArgumentException("O produto " + produto.getNome() + " está indisponível no momento.");
            }

            ItemPedido item = new ItemPedido(pedido, produto, itemDto.quantidade(), produto.getPreco());
            pedido.adicionarItem(item);
            
            subtotal = subtotal.add(item.getSubtotalItem());
            detalhesPedidoStr.append(itemDto.quantidade()).append("x ").append(produto.getNome()).append(", ");
        }

        if (subtotal.compareTo(VALOR_MINIMO_SUBTOTAL) < 0) {
            throw new IllegalArgumentException("O valor mínimo em produtos deve ser de R$ 15,00.");
        }

        BigDecimal valorTotal = subtotal.add(TAXA_ENTREGA);
        pedido.setValorTotal(valorTotal);

        if (dto.formaPagamento() == FormaPagamento.DINHEIRO) {
            if (dto.trocoPara() == null || dto.trocoPara().compareTo(valorTotal) < 0) {
                throw new IllegalArgumentException("Para pagamentos em dinheiro, o valor do troco informado deve ser maior ou igual ao total do pedido (R$ " + valorTotal + ").");
            }
            pedido.setTrocoPara(dto.trocoPara());
        } else {
            pedido.setTrocoPara(null); 
        }

        Pedido pedidoSalvo = pedidoRepository.save(pedido);

        // 3. O momento da verdade: disparo dinâmico para o WhatsApp!
        // Formatamos o número do banco adicionando a máscara obrigatória da WAHA
        String telefoneWaha = usuario.getNumero() + "@c.us";

        notificacaoService.avisarNovoPedido(
            usuario.getNome(), 
            telefoneWaha, 
            detalhesPedidoStr.toString(), 
            "R$ " + valorTotal.toString()
        );

        return pedidoSalvo;
    }

    @Transactional
    public void cancelarPedidoPeloCliente(Long idPedido) {
        Pedido pedido = pedidoRepository.findById(idPedido)
                .orElseThrow(PedidoNaoEncontradoException::new);

        Usuario usuario = usuarioLogado();
        if (!pedido.getUsuario().getIdUsuario().equals(usuario.getIdUsuario())) {
            throw new PedidoNaoPertenceAoUsuarioException();
        }

        if (!pedido.getStatus().permiteCancelamentoCliente()) {
            throw new IllegalStateException("O pedido já está em preparação ou a caminho e não pode ser cancelado pelo cliente.");
        }

        pedido.setStatus(StatusPedido.CANCELADO);
        pedidoRepository.save(pedido);
    }

    private Usuario usuarioLogado() {
        String emailLogado = SecurityContextHolder.getContext().getAuthentication().getName();
        return usuarioRepository.findByEmail(emailLogado)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado."));
    }
}