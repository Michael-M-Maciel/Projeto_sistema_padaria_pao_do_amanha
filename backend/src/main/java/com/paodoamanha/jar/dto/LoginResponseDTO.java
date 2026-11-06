package com.paodoamanha.jar.dto;

import com.paodoamanha.jar.model.enums.Perfil;

public record LoginResponseDTO(
        String token,
        String tipo,
        long expiraEmSegundos,
        String nome,
        Perfil perfil
) {
}
