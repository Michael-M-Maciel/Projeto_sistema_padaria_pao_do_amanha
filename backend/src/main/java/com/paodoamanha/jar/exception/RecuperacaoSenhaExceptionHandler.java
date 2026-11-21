package com.paodoamanha.jar.exception;

import com.paodoamanha.jar.controller.RecuperacaoSenhaController;
import com.paodoamanha.jar.dto.ErroDTO;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Objects;
import java.util.stream.Collectors;

@RestControllerAdvice(assignableTypes = RecuperacaoSenhaController.class)
public class RecuperacaoSenhaExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErroDTO> dadosInvalidos(MethodArgumentNotValidException e) {
        String mensagem = e.getBindingResult().getFieldErrors().stream()
                .map(FieldError::getDefaultMessage)
                .filter(Objects::nonNull)
                .distinct()
                .collect(Collectors.joining(" "));
        return erro(mensagem.isBlank() ? "Dados inválidos." : mensagem);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErroDTO> tokenInvalido(IllegalArgumentException e) {
        return erro(e.getMessage());
    }

    private ResponseEntity<ErroDTO> erro(String mensagem) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ErroDTO(HttpStatus.BAD_REQUEST.value(), mensagem));
    }
}
