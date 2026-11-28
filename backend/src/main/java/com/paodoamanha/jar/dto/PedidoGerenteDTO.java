package com.paodoamanha.jar.dto;

import com.paodoamanha.jar.model.ItemPedido;
import com.paodoamanha.jar.model.Pedido;
import com.paodoamanha.jar.model.enums.FormaPagamento;
import com.paodoamanha.jar.model.enums.StatusPedido;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record PedidoGerenteDTO(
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
        List<ItemPedidoGerenteDTO> itens,
        String nomeCliente,
        String numeroCliente
) {
    public static PedidoGerenteDTO de(Pedido pedido) {
        return new PedidoGerenteDTO(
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
                pedido.getItens().stream().map(ItemPedidoGerenteDTO::de).toList(),
                pedido.getUsuario().getNome(),
                pedido.getUsuario().getNumero()
        );
    }

    public record ItemPedidoGerenteDTO(
            Long idProduto,
            String nomeProduto,
            Integer quantidade,
            BigDecimal precoUnitario
    ) {
        private static ItemPedidoGerenteDTO de(ItemPedido item) {
            return new ItemPedidoGerenteDTO(
                    item.getProduto().getIdProduto(),
                    item.getProduto().getNome(),
                    item.getQuantidade(),
                    item.getPrecoUnitario()
            );
        }
    }
}
