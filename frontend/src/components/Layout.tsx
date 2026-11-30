import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";

export function Layout() {
  const { token, perfil, sair } = useAuth();
  const { quantidade, subtotal, numeroAnimacao } = useCart();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [sacolaPulando, setSacolaPulando] = useState(false);
  const mostrarSacola =
    quantidade > 0 && pathname !== "/carrinho" && pathname !== "/cardapio";

  useEffect(() => {
    if (numeroAnimacao === 0) return;
    setSacolaPulando(true);
    const timeout = window.setTimeout(() => setSacolaPulando(false), 500);
    return () => window.clearTimeout(timeout);
  }, [numeroAnimacao]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    document.documentElement.dataset.sacola = mostrarSacola ? "visivel" : "oculta";
  }, [mostrarSacola]);

  const formatarMoeda = (valor: number) =>
    valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  function encerrar() {
    sair();
    navigate("/");
  }

  return (
    <>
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
              <button type="button" className="link-botao" onClick={encerrar}>Sair</button>
            </>
          ) : (
            <NavLink to="/login">Entrar</NavLink>
          )}
          <Link
            className={`navegacao-sacola ${sacolaPulando ? "navegacao-sacola-pulando" : ""}`}
            to="/carrinho"
            aria-label={`Abrir carrinho com ${quantidade} itens`}
          >
            <span aria-hidden="true">🛒</span>
            <strong>{quantidade}</strong>
          </Link>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>

      {mostrarSacola && (
        <Link className="sacola-flutuante" to="/carrinho" aria-label={`Abrir carrinho com ${quantidade} itens`}>
          <span aria-hidden="true">🛒</span>
          <strong>{quantidade} {quantidade === 1 ? "item" : "itens"} · {formatarMoeda(subtotal)}</strong>
        </Link>
      )}
    </>
  );
}
