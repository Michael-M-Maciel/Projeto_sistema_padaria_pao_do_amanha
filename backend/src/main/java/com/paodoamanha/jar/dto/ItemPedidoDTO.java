package com.paodoamanha.jar.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record ItemPedidoDTO(
        @NotNull(message = "Informe o produto.")
        Long idProduto,
        @NotNull(message = "Informe a quantidade.")
        @Min(value = 1, message = "A quantidade deve ser pelo menos 1.")
        Integer quantidade
) {
}