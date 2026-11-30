package com.paodoamanha.jar.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CadastroRequestDTO(
        @NotBlank(message = "Informe o nome.")
        @Size(max = 100, message = "O nome deve ter no máximo 100 caracteres.")
        String nome,

        @NotBlank(message = "Informe o e-mail.")
        @Email(message = "Informe um e-mail válido.")
        @Size(max = 150, message = "O e-mail deve ter no máximo 150 caracteres.")
        String email,

        @NotBlank(message = "Informe o número de WhatsApp.")
        @Size(max = 20, message = "O número deve ter no máximo 20 caracteres.")
        @Pattern(regexp = "^[+0-9()\\s-]{10,20}$", message = "Informe o WhatsApp com DDD. Exemplo: (81) 98888-7766.")
        String numero,

        @NotBlank(message = "Informe a senha.")
        @Size(min = 8, max = 72, message = "A senha deve ter entre 8 e 72 caracteres.")
        String senha
) {
    public CadastroRequestDTO {
        if (numero != null) {
            numero = numero.replaceAll("\\D", "");
        }
    }
}
