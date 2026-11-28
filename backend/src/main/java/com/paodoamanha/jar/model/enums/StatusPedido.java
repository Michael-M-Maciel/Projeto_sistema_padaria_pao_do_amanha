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

    public boolean podeMudarPara(StatusPedido novoStatus) {
        if (novoStatus == null) {
            return false;
        }

        return switch (this) {
            case RECEBIDO -> novoStatus == EM_PREPARACAO || novoStatus == CANCELADO;
            case EM_PREPARACAO -> novoStatus == SAIU_PARA_ENTREGA || novoStatus == CANCELADO;
            case SAIU_PARA_ENTREGA -> novoStatus == ENTREGUE;
            case ENTREGUE, CANCELADO -> false;
        };
    }
}