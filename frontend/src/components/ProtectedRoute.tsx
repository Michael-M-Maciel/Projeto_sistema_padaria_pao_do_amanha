import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

interface ProtectedRouteProps {
  gerente?: boolean;
}

export function ProtectedRoute({ gerente = false }: ProtectedRouteProps) {
  const { token, perfil } = useAuth();
  const local = useLocation();

  if (!token) {
    return <Navigate to="/login" replace state={{ from: local.pathname }} />;
  }

  if (gerente && perfil !== "GERENTE") {
    return (
        <main className="pagina-central">
          <h1>Acesso permitido somente para gerentes.</h1>
          <p>Sua conta não abre o painel. Você pode continuar pelo perfil ou pelo cardápio.</p>
          <p><Link to="/perfil">Ir para o meu perfil</Link></p>
        </main>
    );
  }

  return <Outlet />;
}
