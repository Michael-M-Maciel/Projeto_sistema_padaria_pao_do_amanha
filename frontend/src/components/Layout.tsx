import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";

export function Layout() {
  const { pathname } = useLocation();
  const { token, perfil, sair } = useAuth();
  const { quantidade, subtotal, numeroAnimacao } = useCart();
  const formatarMoeda = (valor: number) =>
    valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <>
      {pathname !== "/" && (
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

      <main className={pathname === "/" ? "main-inicio" : undefined}>
        <Outlet />
      </main>

      <Link className="sacola-flutuante" to="/carrinho" aria-label={`Abrir carrinho com ${quantidade} itens`}>
        <span aria-hidden="true">🛒</span>
        <strong>{quantidade} {quantidade === 1 ? "item" : "itens"} · {formatarMoeda(subtotal)}</strong>
      </Link>
    </>
  );
}
