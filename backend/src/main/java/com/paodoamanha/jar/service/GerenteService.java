package com.paodoamanha.jar.service;

import com.paodoamanha.jar.dto.AtualizarEstoqueDTO;
import com.paodoamanha.jar.dto.AtualizarStatusPedidoDTO;
import com.paodoamanha.jar.dto.DashboardGerenteDTO;
import com.paodoamanha.jar.dto.PedidoGerenteDTO;
import com.paodoamanha.jar.dto.ProdutoResponseDTO;
import com.paodoamanha.jar.exception.CodigoEntregaInvalidoException;
import com.paodoamanha.jar.model.Pedido;
import com.paodoamanha.jar.model.Produto;
import com.paodoamanha.jar.model.enums.StatusPedido;
import com.paodoamanha.jar.repository.PedidoRepository;
import com.paodoamanha.jar.repository.ProdutoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Comparator;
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
    public List<ProdutoResponseDTO> listarProdutos() {
        return produtoRepository.findAll().stream()
                .sorted(Comparator.comparing(Produto::getCategoria, Comparator.nullsLast(String::compareToIgnoreCase))
                        .thenComparing(Produto::getNome, Comparator.nullsLast(String::compareToIgnoreCase)))
                .map(ProdutoResponseDTO::de)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PedidoGerenteDTO> listarPedidos() {
        return pedidoRepository.findAll().stream().map(PedidoGerenteDTO::de).toList();
    }

    @Transactional
    public ProdutoResponseDTO atualizarEstoque(Long idProduto, AtualizarEstoqueDTO dto) {
        Produto produto = produtoRepository.findById(idProduto)
                .orElseThrow(() -> new IllegalArgumentException("Produto não encontrado."));
        produto.setDisponivelEstoque(dto.disponivel());
        return ProdutoResponseDTO.de(produtoRepository.save(produto));
    }

    @Transactional
    public PedidoGerenteDTO atualizarStatus(Long idPedido, AtualizarStatusPedidoDTO dto) {
        Pedido pedido = pedidoRepository.findById(idPedido)
                .orElseThrow(() -> new IllegalArgumentException("Pedido não encontrado."));
        if (!pedido.getStatus().podeMudarPara(dto.status())) {
            throw new IllegalStateException("Não é possível mudar o pedido de "
                    + pedido.getStatus() + " para " + dto.status() + ".");
        }
        if (dto.status() == StatusPedido.ENTREGUE) {
            validarCodigoEntrega(pedido, dto.codigoEntrega());
        }
        pedido.setStatus(dto.status());
        return PedidoGerenteDTO.de(pedidoRepository.save(pedido));
    }

    private void validarCodigoEntrega(Pedido pedido, String codigoInformado) {
        String esperado = pedido.getCodigoEntrega();
        if (esperado == null || esperado.isBlank()) {
            return; // pedidos antigos, criados antes do código de entrega
        }

        String informado = codigoInformado == null ? "" : codigoInformado.trim();
        if (informado.isEmpty()) {
            throw new CodigoEntregaInvalidoException("Informe o código de entrega do cliente.");
        }

        boolean confere = MessageDigest.isEqual(
                esperado.getBytes(StandardCharsets.UTF_8),
                informado.getBytes(StandardCharsets.UTF_8));
        if (!confere) {
            throw new CodigoEntregaInvalidoException("Código de entrega incorreto.");
        }
    }

    private long quantidade(StatusPedido status) {
        return pedidoRepository.countByStatus(status);
    }
}
