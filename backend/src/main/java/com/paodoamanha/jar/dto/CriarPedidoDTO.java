package com.paodoamanha.jar.dto;

import com.paodoamanha.jar.model.enums.FormaPagamento;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;

public record CriarPedidoDTO(
        // Dados de Entrega
        @NotBlank(message = "Informe o CEP de entrega.")
        @Size(max = 9, message = "O CEP deve ter no máximo 9 caracteres.")
        String cepEntrega,
        @NotBlank(message = "Informe o logradouro.")
        @Size(max = 150, message = "O logradouro deve ter no máximo 150 caracteres.")
        String logradouro,
        @NotBlank(message = "Informe o número.")
        @Size(max = 20, message = "O número deve ter no máximo 20 caracteres.")
        String numero,
        @Size(max = 100, message = "O complemento deve ter no máximo 100 caracteres.")
        String complemento,
        @Size(max = 150, message = "O ponto de referência deve ter no máximo 150 caracteres.")
        String pontoReferencia,

        // Dados Financeiros
        @NotNull(message = "Informe a forma de pagamento.")
        FormaPagamento formaPagamento,
        BigDecimal trocoPara, // Vem preenchido se o cliente pagar em dinheiro

        // Itens do Carrinho
        @NotEmpty(message = "Informe ao menos um item.")
        List<@Valid ItemPedidoDTO> itens
) {
}