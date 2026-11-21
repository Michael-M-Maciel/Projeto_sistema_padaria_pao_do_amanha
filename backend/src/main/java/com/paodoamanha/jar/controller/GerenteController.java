package com.paodoamanha.jar.controller;

import com.paodoamanha.jar.dto.AtualizarEstoqueDTO;
import com.paodoamanha.jar.dto.AtualizarStatusPedidoDTO;
import com.paodoamanha.jar.dto.DashboardGerenteDTO;
import com.paodoamanha.jar.model.Pedido;
import com.paodoamanha.jar.model.Produto;
import com.paodoamanha.jar.service.GerenteService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/gerente")
@CrossOrigin(origins = "*")
public class GerenteController {

    private final GerenteService gerenteService;

    public GerenteController(GerenteService gerenteService) {
        this.gerenteService = gerenteService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardGerenteDTO> dashboard() {
        return ResponseEntity.ok(gerenteService.dashboard());
    }

    @GetMapping("/pedidos")
    public ResponseEntity<List<Pedido>> listarPedidos() {
        return ResponseEntity.ok(gerenteService.listarPedidos());
    }

    @PatchMapping("/pedidos/{idPedido}/status")
    public ResponseEntity<Pedido> atualizarStatus(@PathVariable Long idPedido,
                                                   @Valid @RequestBody AtualizarStatusPedidoDTO dto) {
        return ResponseEntity.ok(gerenteService.atualizarStatus(idPedido, dto));
    }

    @PatchMapping("/produtos/{idProduto}/estoque")
    public ResponseEntity<Produto> atualizarEstoque(@PathVariable Long idProduto,
                                                    @Valid @RequestBody AtualizarEstoqueDTO dto) {
        return ResponseEntity.ok(gerenteService.atualizarEstoque(idProduto, dto));
    }
}
