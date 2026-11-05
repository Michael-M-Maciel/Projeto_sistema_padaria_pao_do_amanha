package com.paodoamanha.jar.controller;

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
    public ResponseEntity<List<Produto>> listarProdutosAtivos() {
        List<Produto> produtos = produtoRepository.findByDisponivelEstoqueTrue();
        return ResponseEntity.ok(produtos);
    }

    // Listar por categoria específica
    @GetMapping("/categoria/{categoria}")
    public ResponseEntity<List<Produto>> listarPorCategoria(@PathVariable String categoria) {
        List<Produto> produtos = produtoRepository.findByCategoriaAndDisponivelEstoqueTrue(categoria);
        return ResponseEntity.ok(produtos);
    }
}