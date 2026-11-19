package com.paodoamanha.jar.dto;

public record DashboardGerenteDTO(
        long totalPedidos,
        long pedidosRecebidos,
        long pedidosEmPreparacao,
        long pedidosSaiuParaEntrega,
        long pedidosEntregues,
        long pedidosCancelados
) {
}
