package com.paodoamanha.jar.dto;

import com.paodoamanha.jar.model.enums.StatusPedido;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AtualizarStatusPedidoDTO(
        @NotNull(message = "Informe o novo status do pedido.")
        StatusPedido status,

        // Obrigatório apenas ao marcar como ENTREGUE (quando o pedido possui código).
        @Size(max = 10, message = "Código de entrega inválido.")
        String codigoEntrega
) {
}
