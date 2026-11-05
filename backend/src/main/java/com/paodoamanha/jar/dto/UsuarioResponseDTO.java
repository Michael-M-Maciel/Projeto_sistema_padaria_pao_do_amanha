package com.paodoamanha.jar.dto;

import com.paodoamanha.jar.model.enums.Perfil;

public record UsuarioResponseDTO(
        Long id,
        String nome,
        String email,
        Perfil perfil
) {
}
