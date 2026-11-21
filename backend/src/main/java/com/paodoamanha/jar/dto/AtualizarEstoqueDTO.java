package com.paodoamanha.jar.dto;

import jakarta.validation.constraints.NotNull;

public record AtualizarEstoqueDTO(
        @NotNull(message = "Informe a disponibilidade do produto.")
        Boolean disponivel
) {
}
