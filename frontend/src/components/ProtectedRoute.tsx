import { Navigate, Outlet, useLocation } from "react-router-dom";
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
        <p>Entre com uma conta que tenha perfil de gerente.</p>
      </main>
    );
  }

  return <Outlet />;
}
