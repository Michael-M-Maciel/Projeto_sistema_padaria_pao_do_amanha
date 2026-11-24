import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { HomePage } from "./pages/HomePage";
import { CatalogPage } from "./pages/CatalogPage";
import { CartPage } from "./pages/CartPage";
import {
  LoginPage,
  CadastroPage,
  RecuperarSenhaPage,
  RedefinirSenhaPage
} from "./pages/AuthPages";
import { ProfilePage } from "./pages/ProfilePage";
import { DashboardPage } from "./pages/DashboardPage";

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="cardapio" element={<CatalogPage />} />
        <Route path="carrinho" element={<CartPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="cadastro" element={<CadastroPage />} />
        <Route path="recuperar-senha" element={<RecuperarSenhaPage />} />
        <Route path="redefinir-senha" element={<RedefinirSenhaPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="perfil" element={<ProfilePage />} />
        </Route>
        <Route element={<ProtectedRoute gerente />}>
          <Route path="dashboard" element={<DashboardPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
