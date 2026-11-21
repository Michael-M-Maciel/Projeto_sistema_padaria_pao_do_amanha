package com.paodoamanha.jar.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.paodoamanha.jar.model.Produto;

import java.util.List;

@Repository
public interface ProdutoRepository extends JpaRepository<Produto, Long> {
    boolean existsByNome(String nome);

    // RF01: Exibir apenas produtos ativos no catálogo do cliente
    List<Produto> findByDisponivelEstoqueTrue();

    // Filtro por categoria com estoque ativo
    List<Produto> findByCategoriaAndDisponivelEstoqueTrue(String categoria);
}