package com.paodoamanha.jar.controller;

import com.paodoamanha.jar.dto.ProdutoResponseDTO;
import com.paodoamanha.jar.model.Produto;
import com.paodoamanha.jar.repository.ProdutoRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/catalogo")
@CrossOrigin(origins = "*") // Permite integração com o frontend
public class CatalogoController {

    private final ProdutoRepository produtoRepository;

    public CatalogoController(ProdutoRepository produtoRepository) {
        this.produtoRepository = produtoRepository;
    }

    // RF01 / CT01: Retorna apenas produtos com estoque ativo
    @GetMapping
    public ResponseEntity<List<ProdutoResponseDTO>> listarProdutosAtivos() {
        List<ProdutoResponseDTO> produtos = produtoRepository.findByDisponivelEstoqueTrue()
                .stream().map(ProdutoResponseDTO::de).toList();
        return ResponseEntity.ok(produtos);
    }

    // Listar por categoria específica
    @GetMapping("/categoria/{categoria}")
    public ResponseEntity<List<ProdutoResponseDTO>> listarPorCategoria(@PathVariable String categoria) {
        List<ProdutoResponseDTO> produtos = produtoRepository
                .findByCategoriaAndDisponivelEstoqueTrue(categoria)
                .stream().map(ProdutoResponseDTO::de).toList();
        return ResponseEntity.ok(produtos);
    }
}