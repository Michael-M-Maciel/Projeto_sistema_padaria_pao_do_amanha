package com.paodoamanha.jar.repository;

import com.paodoamanha.jar.model.Pedido;
import com.paodoamanha.jar.model.enums.StatusPedido;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    // Método útil para o futuro painel do operador listar os pedidos
    List<Pedido> findByStatusOrderByDataHoraAsc(StatusPedido status);

    List<Pedido> findByUsuario_IdUsuarioOrderByDataHoraDesc(Long idUsuario);
}