import { useEffect, useState } from "react";
import { apiRequest, ApiError } from "../api";
import { useAuth } from "../contexts/AuthContext";
import type { DashboardGerente, PedidoGerente, Produto } from "../types";

const proximosStatus: Record<PedidoGerente["status"], PedidoGerente["status"][]> = {
  RECEBIDO: ["EM_PREPARACAO", "CANCELADO"],
  EM_PREPARACAO: ["SAIU_PARA_ENTREGA", "CANCELADO"],
  SAIU_PARA_ENTREGA: ["ENTREGUE"],
  ENTREGUE: [],
  CANCELADO: []
};

const rotulosStatus: Record<PedidoGerente["status"], string> = {
  RECEBIDO: "Recebido",
  EM_PREPARACAO: "Em preparação",
  SAIU_PARA_ENTREGA: "Saiu para entrega",
  ENTREGUE: "Entregue",
  CANCELADO: "Cancelado"
};

export function DashboardPage() {
  const { token } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardGerente | null>(null);
  const [pedidos, setPedidos] = useState<PedidoGerente[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [mensagem, setMensagem] = useState("");

  useEffect(() => {
    if (!token) return;
    Promise.all([
      apiRequest<DashboardGerente>("/gerente/dashboard", {}, token),
      apiRequest<PedidoGerente[]>("/gerente/pedidos", {}, token),
      apiRequest<Produto[]>("/catalogo")
    ]).then(([dadosDashboard, dadosPedidos, dadosProdutos]) => {
      setDashboard(dadosDashboard);
      setPedidos(dadosPedidos);
      setProdutos(dadosProdutos);
    }).catch((erro: Error) => {
      setMensagem(
        erro instanceof ApiError && erro.status === 403
          ? "Acesso permitido somente para gerentes."
          : "Não foi possível carregar o painel."
      );
    });
  }, [token]);

  async function atualizarStatus(idPedido: number, status: PedidoGerente["status"]) {
    setMensagem("");
    try {
      const pedido = await apiRequest<PedidoGerente>(
        `/gerente/pedidos/${idPedido}/status`,
        { method: "PATCH", body: JSON.stringify({ status }) },
        token || undefined
      );
      setPedidos((atuais) =>
        atuais.map((item) => item.idPedido === idPedido ? pedido : item)
      );
    } catch (erro) {
      setMensagem(erro instanceof Error ? erro.message : "Não foi possível atualizar o pedido.");
    }
  }

  async function atualizarEstoque(idProduto: number, disponivel: boolean) {
    try {
      await apiRequest<Produto>(
        `/gerente/produtos/${idProduto}/estoque`,
        { method: "PATCH", body: JSON.stringify({ disponivel }) },
        token || undefined
      );
      setProdutos((atuais) =>
        atuais.map((produto) =>
          produto.idProduto === idProduto
            ? { ...produto, disponivelEstoque: disponivel }
            : produto
        )
      );
    } catch (erro) {
      setMensagem(erro instanceof Error ? erro.message : "Não foi possível atualizar o estoque.");
    }
  }

  return (
    <section className="pagina-dashboard">
      <h1>Dashboard do <span>gerente</span></h1>
      {mensagem && <p className="estado erro" role="alert">{mensagem}</p>}

      {dashboard && (
        <div className="indicadores">
          <article><span>Total</span><strong>{dashboard.totalPedidos}</strong></article>
          <article><span>Recebidos</span><strong>{dashboard.pedidosRecebidos}</strong></article>
          <article><span>Preparação</span><strong>{dashboard.pedidosEmPreparacao}</strong></article>
          <article><span>Entregando</span><strong>{dashboard.pedidosSaiuParaEntrega}</strong></article>
          <article><span>Entregues</span><strong>{dashboard.pedidosEntregues}</strong></article>
          <article><span>Cancelados</span><strong>{dashboard.pedidosCancelados}</strong></article>
        </div>
      )}

      <h2>Pedidos</h2>
      <div className="lista-pedidos">
        {pedidos.map((pedido) => (
          <article className="pedido-card" key={pedido.idPedido}>
            <div>
              <strong>Pedido #{pedido.idPedido}</strong>
              <span>{pedido.status.replace(/_/g, " ")}</span>
              <span>Cliente: {pedido.nomeCliente}</span>
              <a
                href={`https://wa.me/${pedido.numeroCliente.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp: {pedido.numeroCliente}
              </a>
            </div>
            <label>Status
              <select
                value={pedido.status}
                onChange={(evento) =>
                  atualizarStatus(pedido.idPedido, evento.target.value as PedidoGerente["status"])
                }
              >
                {[pedido.status, ...proximosStatus[pedido.status]].map((status) => (
                  <option value={status} key={status}>{rotulosStatus[status]}</option>
                ))}
              </select>
            </label>
          </article>
        ))}
      </div>

      <h2>Estoque rápido</h2>
      <div className="lista-pedidos">
        {produtos.map((produto) => (
          <article className="pedido-card" key={produto.idProduto}>
            <div>
              <strong>{produto.nome}</strong>
              <span>{produto.disponivelEstoque ? "Disponível" : "Indisponível"}</span>
            </div>
            <button
              type="button"
              onClick={() => atualizarEstoque(produto.idProduto, !produto.disponivelEstoque)}
            >
              {produto.disponivelEstoque ? "Desativar" : "Ativar"}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
