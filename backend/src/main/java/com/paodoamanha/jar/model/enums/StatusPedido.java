package com.paodoamanha.jar.model.enums;

public enum StatusPedido {
    RECEBIDO,
    EM_PREPARACAO,
    SAIU_PARA_ENTREGA,
    ENTREGUE,
    CANCELADO;

    // Regra RN05: Cancelamento pelo cliente só é permitido enquanto o status for 'RECEBIDO'
    public boolean permiteCancelamentoCliente() {
        return this == RECEBIDO;
    }
}