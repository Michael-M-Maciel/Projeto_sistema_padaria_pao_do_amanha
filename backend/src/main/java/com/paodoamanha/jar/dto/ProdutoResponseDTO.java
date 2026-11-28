package com.paodoamanha.jar.dto;

import com.paodoamanha.jar.model.Produto;

import java.math.BigDecimal;

public record ProdutoResponseDTO(
        Long idProduto,
        String nome,
        String descricao,
        BigDecimal preco,
        String categoria,
        Boolean disponivelEstoque
) {
    public static ProdutoResponseDTO de(Produto produto) {
        return new ProdutoResponseDTO(
                produto.getIdProduto(),
                produto.getNome(),
                produto.getDescricao(),
                produto.getPreco(),
                produto.getCategoria(),
                produto.getDisponivelEstoque()
        );
    }
}
