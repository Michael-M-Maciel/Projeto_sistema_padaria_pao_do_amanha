package com.paodoamanha.jar.dto;

import com.paodoamanha.jar.model.enums.FormaPagamento;
import java.math.BigDecimal;
import java.util.List;

public record CriarPedidoDTO(
        // Dados de Entrega
        String cepEntrega,
        String logradouro,
        String numero,
        String complemento,
        String pontoReferencia,

        // Dados Financeiros
        FormaPagamento formaPagamento,
        BigDecimal trocoPara, // Vem preenchido se o cliente pagar em dinheiro

        // Itens do Carrinho
        List<ItemPedidoDTO> itens
) {
}