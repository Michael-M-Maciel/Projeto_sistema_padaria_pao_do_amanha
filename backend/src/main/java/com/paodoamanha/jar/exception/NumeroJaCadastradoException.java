package com.paodoamanha.jar.exception;

public class NumeroJaCadastradoException extends RuntimeException {

    public NumeroJaCadastradoException() {
        super("Já existe uma conta cadastrada com este número de WhatsApp.");
    }
}
