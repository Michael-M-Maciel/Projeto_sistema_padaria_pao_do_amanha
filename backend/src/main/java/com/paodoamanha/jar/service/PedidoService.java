package com.paodoamanha.jar.service;

import com.paodoamanha.jar.dto.CriarPedidoDTO;
import com.paodoamanha.jar.dto.ItemPedidoDTO;
import com.paodoamanha.jar.model.ItemPedido;
import com.paodoamanha.jar.model.Pedido;
import com.paodoamanha.jar.model.Produto;
import com.paodoamanha.jar.model.enums.FormaPagamento;
import com.paodoamanha.jar.model.enums.StatusPedido;
import com.paodoamanha.jar.repository.PedidoRepository;
import com.paodoamanha.jar.repository.ProdutoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Service
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final ProdutoRepository produtoRepository;
    private final ValidacaoHorarioService horarioService;

    // Constantes das Regras de Negócio
    private static final BigDecimal TAXA_ENTREGA = new BigDecimal("5.00");
    private static final BigDecimal VALOR_MINIMO_SUBTOTAL = new BigDecimal("15.00");

    public PedidoService(PedidoRepository pedidoRepository, ProdutoRepository produtoRepository, ValidacaoHorarioService horarioService) {
        this.pedidoRepository = pedidoRepository;
        this.produtoRepository = produtoRepository;
        this.horarioService = horarioService;
    }

    @Transactional
    public Pedido processarNovoPedido(CriarPedidoDTO dto) {
        // RN03 / RF08: Validar horário de funcionamento (06:00 às 20:00)
        if (!horarioService.isLojaAberta(LocalTime.now())) {
            throw new IllegalArgumentException("A padaria está fechada. Horário de funcionamento: 06:00 às 20:00.");
        }

        Pedido pedido = new Pedido();
        pedido.setDataHora(LocalDateTime.now());
        pedido.setStatus(StatusPedido.RECEBIDO); // Estado inicial obrigatório
        pedido.setCepEntrega(dto.cepEntrega());
        pedido.setLogradouro(dto.logradouro());
        pedido.setNumero(dto.numero());
        pedido.setComplemento(dto.complemento());
        pedido.setPontoReferencia(dto.pontoReferencia());
        pedido.setFormaPagamento(dto.formaPagamento());
        pedido.setTaxaEntrega(TAXA_ENTREGA); // RN01: Taxa fixa de R$ 5,00

        BigDecimal subtotal = BigDecimal.ZERO;

        // Processa cada item vindo do carrinho (DTO)
        for (ItemPedidoDTO itemDto : dto.itens()) {
            Produto produto = produtoRepository.findById(itemDto.idProduto())
                    .orElseThrow(() -> new IllegalArgumentException("Produto não encontrado: " + itemDto.idProduto()));

            if (!produto.getDisponivelEstoque()) {
                throw new IllegalArgumentException("O produto " + produto.getNome() + " está indisponível no momento.");
            }

            ItemPedido item = new ItemPedido(pedido, produto, itemDto.quantidade(), produto.getPreco());
            pedido.adicionarItem(item);
            
            subtotal = subtotal.add(item.getSubtotalItem());
        }

        // RN04: Validar subtotal mínimo de produtos de R$ 15,00 (sem o frete)
        if (subtotal.compareTo(VALOR_MINIMO_SUBTOTAL) < 0) {
            throw new IllegalArgumentException("O valor mínimo em produtos deve ser de R$ 15,00.");
        }

        BigDecimal valorTotal = subtotal.add(TAXA_ENTREGA);
        pedido.setValorTotal(valorTotal);

        // RN02 / RF05: Validação estrita de troco para dinheiro
        if (dto.formaPagamento() == FormaPagamento.DINHEIRO) {
            if (dto.trocoPara() == null || dto.trocoPara().compareTo(valorTotal) < 0) {
                throw new IllegalArgumentException("Para pagamentos em dinheiro, o valor do troco informado deve ser maior ou igual ao total do pedido (R$ " + valorTotal + ").");
            }
            pedido.setTrocoPara(dto.trocoPara());
        } else {
            // Se for PIX, Crédito ou Débito, garantimos que o troco fica vazio
            pedido.setTrocoPara(null); 
        }

        // Salva tudo no banco de dados
        return pedidoRepository.save(pedido);
    }

    @Transactional
    public void cancelarPedidoPeloCliente(Long idPedido) {
        Pedido pedido = pedidoRepository.findById(idPedido)
                .orElseThrow(() -> new IllegalArgumentException("Pedido não encontrado."));

        // RN05: O cliente só pode cancelar se o padeiro ainda não começou a preparar
        if (!pedido.getStatus().permiteCancelamentoCliente()) {
            throw new IllegalStateException("O pedido já está em preparação ou a caminho e não pode ser cancelado pelo cliente.");
        }

        pedido.setStatus(StatusPedido.CANCELADO);
        pedidoRepository.save(pedido);
    }
}