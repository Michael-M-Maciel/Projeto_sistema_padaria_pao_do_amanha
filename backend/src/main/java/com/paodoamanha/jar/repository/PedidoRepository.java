package com.paodoamanha.jar.repository;

import com.paodoamanha.jar.model.Pedido;
import com.paodoamanha.jar.model.enums.StatusPedido;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    List<Pedido> findByUsuario_IdUsuarioOrderByDataHoraDesc(Long idUsuario);

    long countByStatus(StatusPedido status);
}