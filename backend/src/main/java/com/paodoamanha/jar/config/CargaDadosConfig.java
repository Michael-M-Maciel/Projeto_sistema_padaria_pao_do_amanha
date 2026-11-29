package com.paodoamanha.jar.config;

import com.paodoamanha.jar.model.Produto;
import com.paodoamanha.jar.repository.ProdutoRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.List;

@Configuration
public class CargaDadosConfig {

    @Bean
    CommandLineRunner inicializarBanco(ProdutoRepository produtoRepository) {
        return args -> {
            List<Produto> produtosIniciais = List.of(
                    new Produto("Pão Francês (kg)", "Crocante por fora e macio por dentro", new BigDecimal("18.90"), "Pães", true),
                    new Produto("Pão de Queijo Tradicional", "Feito com queijo minas curado", new BigDecimal("4.50"), "Salgados", true),
                    new Produto("Croissant de Manteiga", "Massa folhada francesa artesanal", new BigDecimal("9.00"), "Pães", true),
                    new Produto("Sonho de Creme", "Recheio cremoso com baunilha", new BigDecimal("7.00"), "Doces", true),
                    new Produto("Broa de Milho", "Broa caseira de milho", new BigDecimal("5.00"), "Pães", false),
                    new Produto("Café Expresso", "Café preparado na hora", new BigDecimal("5.00"), "Bebidas", true),
                    new Produto("Capuccino", "Bebida cremosa de café com leite", new BigDecimal("8.00"), "Bebidas", true)
            );

            produtosIniciais.stream()
                    .filter(produto -> !produtoRepository.existsByNome(produto.getNome()))
                    .forEach(produtoRepository::save);
        };
    }
}