package com.paodoamanha.jar.exception;

import com.paodoamanha.jar.controller.PedidoController;
import com.paodoamanha.jar.dto.ErroDTO;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Objects;
import java.util.stream.Collectors;

@RestControllerAdvice(assignableTypes = PedidoController.class)
public class PedidoExceptionHandler {

    @ExceptionHandler(PedidoNaoEncontradoException.class)
    public ResponseEntity<ErroDTO> pedidoNaoEncontrado(PedidoNaoEncontradoException e) {
        return erro(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler(PedidoNaoPertenceAoUsuarioException.class)
    public ResponseEntity<ErroDTO> pedidoDeOutroUsuario(PedidoNaoPertenceAoUsuarioException e) {
        return erro(HttpStatus.FORBIDDEN, e.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErroDTO> dadosInvalidos(MethodArgumentNotValidException e) {
        String mensagem = e.getBindingResult().getFieldErrors().stream()
                .map(FieldError::getDefaultMessage)
                .filter(Objects::nonNull)
                .distinct()
                .collect(Collectors.joining(" "));

        return erro(HttpStatus.BAD_REQUEST,
                mensagem.isBlank() ? "Dados do pedido inválidos." : mensagem);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErroDTO> regraInvalida(IllegalArgumentException e) {
        return erro(HttpStatus.BAD_REQUEST, e.getMessage());
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<ErroDTO> estadoInvalido(IllegalStateException e) {
        return erro(HttpStatus.CONFLICT, e.getMessage());
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErroDTO> formatoInvalido(HttpMessageNotReadableException e) {
        return erro(HttpStatus.BAD_REQUEST, "JSON do pedido inválido.");
    }

    private ResponseEntity<ErroDTO> erro(HttpStatus status, String mensagem) {
        return ResponseEntity.status(status)
                .body(new ErroDTO(status.value(), mensagem));
    }
}
