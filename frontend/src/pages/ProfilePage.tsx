import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest, ApiError } from "../api";
import { useAuth } from "../contexts/AuthContext";
import type { Pedido, Usuario } from "../types";

function formatarMoeda(valor: number | string) {
  return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function ProfilePage() {
  const { token, sair } = useAuth();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [mensagem, setMensagem] = useState("");
  const local = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) return;
    Promise.all([
      apiRequest<Usuario>("/usuarios/me", {}, token),
      apiRequest<Pedido[]>("/pedidos", {}, token)
    ]).then(([dadosUsuario, dadosPedidos]) => {
      setUsuario(dadosUsuario);
      setPedidos(dadosPedidos);
    }).catch((erro: Error) => {
      if (erro instanceof ApiError && erro.status === 401) {
        sair();
        navigate("/login", { replace: true });
        return;
      }
      setMensagem(erro.message);
    });
  }, [token, navigate, sair]);

  async function cancelar(idPedido: number) {
    setMensagem("");
    try {
      await apiRequest(`/pedidos/${idPedido}/cancelar`, { method: "PATCH" }, token || undefined);
      setPedidos((atuais) =>
        atuais.map((pedido) =>
          pedido.idPedido === idPedido ? { ...pedido, status: "CANCELADO" } : pedido
        )
      );
    } catch (erro) {
      setMensagem(erro instanceof Error ? erro.message : "Não foi possível cancelar o pedido.");
    }
  }

  return (
    <section className="pagina-perfil">
      {typeof local.state === "object" && local.state && "pedidoCriado" in local.state && (
        <p className="estado sucesso" role="status">Pedido criado com sucesso.</p>
      )}
      {mensagem && <p className="estado erro" role="alert">{mensagem}</p>}

      <aside className="cartao-perfil">
        <h1>Meu <span>perfil</span></h1>
        {usuario ? (
          <>
            <p><strong>{usuario.nome}</strong></p>
            <p>{usuario.email}</p>
            <p>{usuario.numero}</p>
          </>
        ) : (
          <p>Carregando...</p>
        )}
      </aside>

      <section>
        <h2>Meus pedidos</h2>
        {pedidos.length === 0 ? (
          <p>Você ainda não fez pedidos.</p>
        ) : (
          <div className="lista-pedidos">
            {pedidos.map((pedido) => (
              <article className="pedido-card" key={pedido.idPedido}>
                <div>
                  <strong>Pedido #{pedido.idPedido}</strong>
                  <span>{pedido.status.replace(/_/g, " ")}</span>
                </div>
                <p>{formatarMoeda(pedido.valorTotal)} • {pedido.formaPagamento}</p>
                {pedido.status === "RECEBIDO" && (
                  <button type="button" onClick={() => cancelar(pedido.idPedido)}>
                    Cancelar pedido
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
        <Link className="botao principal" to="/cardapio">Voltar ao cardápio</Link>
      </section>
    </section>
  );
}
