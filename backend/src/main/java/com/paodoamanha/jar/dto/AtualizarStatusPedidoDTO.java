package com.paodoamanha.jar.dto;

import com.paodoamanha.jar.model.enums.StatusPedido;
import jakarta.validation.constraints.NotNull;

public record AtualizarStatusPedidoDTO(
        @NotNull(message = "Informe o novo status do pedido.")
        StatusPedido status
) {
}
