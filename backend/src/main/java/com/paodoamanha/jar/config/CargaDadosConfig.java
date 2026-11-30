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
            // Remove item indesejado se já estiver salvo no banco e atualiza/limpa os antigos
            for (Produto p : produtoRepository.findAll()) {
                if ("Vitamina de Banana com Aveia".equals(p.getNome())) {
                    produtoRepository.delete(p);
                } else if ("Bolo de Milho Cremoso".equals(p.getNome())) {
                    if (produtoRepository.existsByNome("Bolo de Fubá com Goiabada")) {
                        produtoRepository.delete(p);
                    } else {
                        p.setNome("Bolo de Fubá com Goiabada");
                        p.setDescricao("Receita caseira de fubá com pedaços de goiabada derretida");
                        produtoRepository.save(p);
                    }
                } else if ("Brigadeiro Gourmet".equals(p.getNome())) {
                    if (produtoRepository.existsByNome("Carolina de Doce de Leite")) {
                        produtoRepository.delete(p);
                    } else {
                        p.setNome("Carolina de Doce de Leite");
                        p.setDescricao("Massa choux recheada com doce de leite e cobertura de chocolate");
                        p.setPreco(new BigDecimal("7.50"));
                        produtoRepository.save(p);
                    }
                }
            }

            List<Produto> produtosIniciais = List.of(
                    // 1. Pães e Salgados (8 itens visíveis + Broa reservada para regra de estoque)
                    new Produto("Pão Francês (kg)", "Crocante por fora e macio por dentro", new BigDecimal("18.90"), "Pães", true),
                    new Produto("Pão de Queijo Tradicional", "Feito com queijo minas curado", new BigDecimal("4.50"), "Salgados", true),
                    new Produto("Croissant de Manteiga", "Massa folhada francesa artesanal", new BigDecimal("9.00"), "Pães", true),
                    new Produto("Pão Australiano Artesanal", "Massa escura macia com toque de mel e cacau", new BigDecimal("14.90"), "Pães", true),
                    new Produto("Baguete Rústica Artesanal", "Casca dourada e crocante com miolo leve", new BigDecimal("11.50"), "Pães", true),
                    new Produto("Empada Cremosa de Frango", "Massa leve que derrete na boca com recheio temperado", new BigDecimal("8.50"), "Salgados", true),
                    new Produto("Coxinha de Frango com Catupiry", "Massa dourada crocante com recheio cremoso", new BigDecimal("8.00"), "Salgados", true),
                    new Produto("Enroladinho de Presunto e Queijo", "Massa macia assada no forno recheada na hora", new BigDecimal("7.50"), "Salgados", true),
                    new Produto("Broa de Milho", "Broa caseira de milho", new BigDecimal("5.00"), "Pães", false),

                    // 2. Doces e Bolos (8 itens)
                    new Produto("Sonho de Creme", "Recheio cremoso com baunilha", new BigDecimal("7.00"), "Doces", true),
                    new Produto("Bolo de Chocolate Artesanal", "Fatia úmida com cobertura cremosa de brigadeiro", new BigDecimal("11.00"), "Doces", true),
                    new Produto("Tartelete de Limão Siciliano", "Base crocante, creme cítrico e merengue maçaricado", new BigDecimal("10.50"), "Doces", true),
                    new Produto("Bolo de Cenoura com Chocolate", "Fatia fofinha com calda cremosa de chocolate", new BigDecimal("9.50"), "Doces", true),
                    new Produto("Bolo de Fubá com Goiabada", "Receita caseira de fubá com pedaços de goiabada derretida", new BigDecimal("8.50"), "Doces", true),
                    new Produto("Pudim de Leite Condensado", "Fatia cremosa com calda dourada de caramelo", new BigDecimal("9.00"), "Doces", true),
                    new Produto("Carolina de Doce de Leite", "Massa choux recheada com doce de leite e cobertura de chocolate", new BigDecimal("7.50"), "Doces", true),
                    new Produto("Pastel de Belém", "Massa folhada crocante com creme caramelizado", new BigDecimal("8.50"), "Doces", true),

                    // 3. Bebidas (8 itens)
                    new Produto("Café Expresso", "Café preparado na hora", new BigDecimal("5.00"), "Bebidas", true),
                    new Produto("Capuccino", "Bebida cremosa de café com leite", new BigDecimal("8.00"), "Bebidas", true),
                    new Produto("Café Gelado Cremoso", "Expresso artesanal batido com leite gelado e gelo", new BigDecimal("12.00"), "Bebidas", true),
                    new Produto("Suco Natural de Laranja", "Laranjas frescas espremidas na hora", new BigDecimal("9.50"), "Bebidas", true),
                    new Produto("Café com Leite Tradicional", "Café coado na hora com leite vaporizado", new BigDecimal("6.50"), "Bebidas", true),
                    new Produto("Chocolate Quente Cremoso", "Cacau selecionado derretido no leite vaporizado", new BigDecimal("10.00"), "Bebidas", true),
                    new Produto("Suco Natural de Acerola", "Polpa fresca batida na hora, gelado e refrescante", new BigDecimal("8.50"), "Bebidas", true),
                    new Produto("Vitamina de Morango", "Morango fresco batido com leite gelado e textura cremosa", new BigDecimal("11.00"), "Bebidas", true)
            );

            produtosIniciais.stream()
                    .filter(produto -> !produtoRepository.existsByNome(produto.getNome()))
                    .forEach(produtoRepository::save);
        };
    }
}