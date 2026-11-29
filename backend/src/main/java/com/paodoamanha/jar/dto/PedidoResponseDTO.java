package com.paodoamanha.jar.dto;

import com.paodoamanha.jar.model.ItemPedido;
import com.paodoamanha.jar.model.Pedido;
import com.paodoamanha.jar.model.enums.FormaPagamento;
import com.paodoamanha.jar.model.enums.StatusPedido;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record PedidoResponseDTO(
        Long idPedido,
        LocalDateTime dataHora,
        StatusPedido status,
        FormaPagamento formaPagamento,
        BigDecimal taxaEntrega,
        BigDecimal valorTotal,
        BigDecimal trocoPara,
        String cepEntrega,
        String logradouro,
        String numero,
        String complemento,
        String pontoReferencia,
        List<ItemPedidoResponseDTO> itens,
        String codigoEntrega
) {
    public static PedidoResponseDTO de(Pedido pedido) {
        return new PedidoResponseDTO(
                pedido.getIdPedido(),
                pedido.getDataHora(),
                pedido.getStatus(),
                pedido.getFormaPagamento(),
                pedido.getTaxaEntrega(),
                pedido.getValorTotal(),
                pedido.getTrocoPara(),
                pedido.getCepEntrega(),
                pedido.getLogradouro(),
                pedido.getNumero(),
                pedido.getComplemento(),
                pedido.getPontoReferencia(),
                pedido.getItens().stream().map(ItemPedidoResponseDTO::de).toList(),
                // O código só é mostrado ao cliente quando o pedido sai para entrega.
                pedido.getStatus() == StatusPedido.SAIU_PARA_ENTREGA ? pedido.getCodigoEntrega() : null
        );
    }

    public record ItemPedidoResponseDTO(
            Long idItem,
            Integer quantidade,
            BigDecimal precoUnitario,
            ProdutoResponseDTO produto
    ) {
        private static ItemPedidoResponseDTO de(ItemPedido item) {
            return new ItemPedidoResponseDTO(
                    item.getIdItem(),
                    item.getQuantidade(),
                    item.getPrecoUnitario(),
                    ProdutoResponseDTO.de(item.getProduto())
            );
        }
    }
}
