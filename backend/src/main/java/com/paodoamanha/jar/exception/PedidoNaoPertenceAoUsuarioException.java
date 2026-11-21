package com.paodoamanha.jar.exception;

public class PedidoNaoPertenceAoUsuarioException extends RuntimeException {

    public PedidoNaoPertenceAoUsuarioException() {
        super("Este pedido não pertence ao usuário autenticado.");
    }
}
