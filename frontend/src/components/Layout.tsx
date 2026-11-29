import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";

export function Layout() {
  const { token, perfil, sair } = useAuth();
  const { quantidade, subtotal, numeroAnimacao } = useCart();
  const isHomePage = useLocation().pathname === "/";
  const formatarMoeda = (valor: number) =>
    valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <>
      {!isHomePage && (
        <header className="cabecalho">
          <Link className="marca" to="/" aria-label="Ir para o início">
            <span className="marca-simbolo">P</span>
            <span>
              <small>PADARIA ARTESANAL</small>
              <strong>Pão do Amanhã</strong>
            </span>
          </Link>

          <nav className="navegacao" aria-label="Navegação principal">
            <NavLink to="/cardapio">Cardápio</NavLink>
            {token ? (
              <>
                <NavLink to="/perfil">Perfil</NavLink>
                {perfil === "GERENTE" && <NavLink to="/dashboard">Painel</NavLink>}
                <button type="button" className="link-botao" onClick={sair}>Sair</button>
              </>
            ) : (
              <NavLink to="/login">Entrar</NavLink>
            )}
            <Link
              key={numeroAnimacao}
              className={`navegacao-sacola ${numeroAnimacao > 0 ? "navegacao-sacola-pulando" : ""}`}
              to="/carrinho"
              aria-label={`Abrir carrinho com ${quantidade} itens`}
            >
              <span aria-hidden="true">🛒</span>
              <strong>{quantidade}</strong>
            </Link>
          </nav>
        </header>
      )}

      <main>
        <Outlet />
      </main>

      {!isHomePage && (
        <Link className="sacola-flutuante" to="/carrinho" aria-label={`Abrir carrinho com ${quantidade} itens`}>
          <span aria-hidden="true">🛒</span>
          <strong>{quantidade} {quantidade === 1 ? "item" : "itens"} · {formatarMoeda(subtotal)}</strong>
        </Link>
      )}
    </>
  );
}
