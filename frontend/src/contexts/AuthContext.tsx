import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { Perfil } from "../types";

interface AuthContextValue {
  token: string | null;
  perfil: Perfil | null;
  nome: string | null;
  entrar: (token: string, perfil: Perfil, nome: string) => void;
  sair: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem("paoDoAmanhaToken")
  );
  const [perfil, setPerfil] = useState<Perfil | null>(
    () => localStorage.getItem("paoDoAmanhaPerfil") as Perfil | null
  );
  const [nome, setNome] = useState<string | null>(
    () => localStorage.getItem("paoDoAmanhaNome")
  );

  function entrar(novoToken: string, novoPerfil: Perfil, novoNome: string) {
    localStorage.setItem("paoDoAmanhaToken", novoToken);
    localStorage.setItem("paoDoAmanhaPerfil", novoPerfil);
    localStorage.setItem("paoDoAmanhaNome", novoNome);
    setToken(novoToken);
    setPerfil(novoPerfil);
    setNome(novoNome);
  }

  function sair() {
    localStorage.removeItem("paoDoAmanhaToken");
    localStorage.removeItem("paoDoAmanhaPerfil");
    localStorage.removeItem("paoDoAmanhaNome");
    setToken(null);
    setPerfil(null);
    setNome(null);
  }

  const valor = useMemo(
    () => ({ token, perfil, nome, entrar, sair }),
    [token, perfil, nome]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  return contexto;
}
