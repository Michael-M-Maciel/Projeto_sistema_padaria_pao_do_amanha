package com.paodoamanha.jar.service;

import com.paodoamanha.jar.dto.AtualizarEstoqueDTO;
import com.paodoamanha.jar.dto.AtualizarStatusPedidoDTO;
import com.paodoamanha.jar.dto.DashboardGerenteDTO;
import com.paodoamanha.jar.model.Pedido;
import com.paodoamanha.jar.model.Produto;
import com.paodoamanha.jar.model.enums.StatusPedido;
import com.paodoamanha.jar.repository.PedidoRepository;
import com.paodoamanha.jar.repository.ProdutoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class GerenteService {

    private final PedidoRepository pedidoRepository;
    private final ProdutoRepository produtoRepository;

    public GerenteService(PedidoRepository pedidoRepository, ProdutoRepository produtoRepository) {
        this.pedidoRepository = pedidoRepository;
        this.produtoRepository = produtoRepository;
    }

    @Transactional(readOnly = true)
    public DashboardGerenteDTO dashboard() {
        return new DashboardGerenteDTO(
                pedidoRepository.count(),
                quantidade(StatusPedido.RECEBIDO),
                quantidade(StatusPedido.EM_PREPARACAO),
                quantidade(StatusPedido.SAIU_PARA_ENTREGA),
                quantidade(StatusPedido.ENTREGUE),
                quantidade(StatusPedido.CANCELADO)
        );
    }

    @Transactional(readOnly = true)
    public List<Pedido> listarPedidos() {
        return pedidoRepository.findAll();
    }

    @Transactional
    public Produto atualizarEstoque(Long idProduto, AtualizarEstoqueDTO dto) {
        Produto produto = produtoRepository.findById(idProduto)
                .orElseThrow(() -> new IllegalArgumentException("Produto não encontrado."));
        produto.setDisponivelEstoque(dto.disponivel());
        return produtoRepository.save(produto);
    }

    @Transactional
    public Pedido atualizarStatus(Long idPedido, AtualizarStatusPedidoDTO dto) {
        Pedido pedido = pedidoRepository.findById(idPedido)
                .orElseThrow(() -> new IllegalArgumentException("Pedido não encontrado."));
        pedido.setStatus(dto.status());
        return pedidoRepository.save(pedido);
    }

    private long quantidade(StatusPedido status) {
        return pedidoRepository.findByStatusOrderByDataHoraAsc(status).size();
    }
}
