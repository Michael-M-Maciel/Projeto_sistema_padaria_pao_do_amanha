package com.paodoamanha.jar.controller;

import com.paodoamanha.jar.dto.CriarPedidoDTO;
import com.paodoamanha.jar.model.Pedido;
import com.paodoamanha.jar.service.PedidoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pedidos")
@CrossOrigin(origins = "*") // Permite a comunicação com o JavaScript do Frontend
public class PedidoController {

    private final PedidoService pedidoService;

    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    // Recebe o DTO do Frontend, delega a validação ao Service e retorna 201 (Created)
    @PostMapping
    public ResponseEntity<Pedido> criarPedido(@Valid @RequestBody CriarPedidoDTO dto) {
        Pedido novoPedido = pedidoService.processarNovoPedido(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(novoPedido);
    }

    @GetMapping
    public ResponseEntity<List<Pedido>> listarMeusPedidos() {
        return ResponseEntity.ok(pedidoService.listarPedidosDoUsuario());
    }

    // RN05: Rota para o cliente cancelar o pedido caso ainda esteja como RECEBIDO
    @PatchMapping("/{idPedido}/cancelar")
    public ResponseEntity<Void> cancelarPedido(@PathVariable Long idPedido) {
        pedidoService.cancelarPedidoPeloCliente(idPedido);
        return ResponseEntity.noContent().build();
    }
}