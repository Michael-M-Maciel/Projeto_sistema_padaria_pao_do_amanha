package com.paodoamanha.jar.dto;

public record LojaStatusDTO(
        boolean aberta,
        String abertura,
        String fechamento,
        String mensagem
) {
}
