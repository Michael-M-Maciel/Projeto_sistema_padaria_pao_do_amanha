import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest, ApiError } from "../api";
import { useAuth } from "../contexts/AuthContext";
import type { LoginResponse } from "../types";

interface MensagemProps {
  mensagem: string;
}

function Mensagem({ mensagem }: MensagemProps) {
  return mensagem ? <p className="estado erro" role="alert">{mensagem}</p> : null;
}

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);
  const { entrar } = useAuth();
  const navigate = useNavigate();
  const local = useLocation();

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    setMensagem("");
    setEnviando(true);
    try {
      const dados = await apiRequest<LoginResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, senha })
      });
      entrar(dados.token, dados.perfil, dados.nome);
      const destino =
        typeof local.state === "object" && local.state && "from" in local.state
          ? String(local.state.from)
          : dados.perfil === "GERENTE" ? "/dashboard" : "/perfil";
      navigate(destino, { replace: true });
    } catch (erro) {
      setMensagem(erro instanceof ApiError ? erro.message : "Não foi possível entrar.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="pagina-autenticacao">
      <form className="formulario" onSubmit={enviar}>
        <h1>Entrar na <span>padaria</span></h1>
        <label>E-mail
          <input type="email" value={email} onChange={(evento) => setEmail(evento.target.value)} required />
        </label>
        <label>Senha
          <input type="password" value={senha} onChange={(evento) => setSenha(evento.target.value)} required />
        </label>
        <Mensagem mensagem={mensagem} />
        <button className="botao principal largura-total" type="submit" disabled={enviando}>
          {enviando ? "Entrando..." : "Entrar"}
        </button>
        <div className="links-formulario">
          <Link to="/cadastro">Criar cadastro</Link>
          <Link to="/recuperar-senha">Esqueci a senha</Link>
        </div>
      </form>
    </main>
  );
}

export function CadastroPage() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [numero, setNumero] = useState("");
  const [senha, setSenha] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [sucesso, setSucesso] = useState(false);

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    setMensagem("");
    setSucesso(false);
    try {
      await apiRequest("/auth/cadastro", {
        method: "POST",
        body: JSON.stringify({ nome, email, numero, senha })
      });
      setSucesso(true);
      setNome("");
      setEmail("");
      setNumero("");
      setSenha("");
    } catch (erro) {
      setMensagem(erro instanceof ApiError ? erro.message : "Não foi possível cadastrar.");
    }
  }

  return (
    <main className="pagina-autenticacao">
      <form className="formulario" onSubmit={enviar}>
        <h1>Criar <span>cadastro</span></h1>
        <label>Nome
          <input value={nome} onChange={(evento) => setNome(evento.target.value)} maxLength={100} required />
        </label>
        <label>E-mail
          <input type="email" value={email} onChange={(evento) => setEmail(evento.target.value)} required />
        </label>
        <label>WhatsApp
          <input value={numero} onChange={(evento) => setNumero(evento.target.value)} placeholder="+5581999999999" required />
        </label>
        <label>Senha
          <input type="password" value={senha} onChange={(evento) => setSenha(evento.target.value)} minLength={8} maxLength={72} required />
        </label>
        {sucesso && <p className="estado sucesso" role="status">Cadastro realizado. Você já pode entrar.</p>}
        <Mensagem mensagem={mensagem} />
        <button className="botao principal largura-total" type="submit">Cadastrar</button>
        <div className="links-formulario"><Link to="/login">Voltar ao login</Link></div>
      </form>
    </main>
  );
}

export function RecuperarSenhaPage() {
  const [email, setEmail] = useState("");
  const [mensagem, setMensagem] = useState("");

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    setMensagem("");
    try {
      const dados = await apiRequest<{ mensagem: string }>("/auth/recuperar-senha", {
        method: "POST",
        body: JSON.stringify({ email })
      });
      setMensagem(dados.mensagem);
    } catch (erro) {
      setMensagem(erro instanceof ApiError ? erro.message : "Não foi possível solicitar a recuperação.");
    }
  }

  return (
    <main className="pagina-autenticacao">
      <form className="formulario" onSubmit={enviar}>
        <h1>Recuperar <span>senha</span></h1>
        <label>E-mail cadastrado
          <input type="email" value={email} onChange={(evento) => setEmail(evento.target.value)} required />
        </label>
        <Mensagem mensagem={mensagem} />
        <button className="botao principal largura-total" type="submit">Enviar instruções</button>
        <div className="links-formulario">
          <Link to="/redefinir-senha">Já tenho o token</Link>
          <Link to="/login">Voltar ao login</Link>
        </div>
      </form>
    </main>
  );
}

export function RedefinirSenhaPage() {
  const [token, setToken] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [sucesso, setSucesso] = useState(false);

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    setMensagem("");
    setSucesso(false);
    try {
      await apiRequest("/auth/redefinir-senha", {
        method: "POST",
        body: JSON.stringify({ token, novaSenha })
      });
      setSucesso(true);
    } catch (erro) {
      setMensagem(erro instanceof ApiError ? erro.message : "Não foi possível redefinir a senha.");
    }
  }

  return (
    <main className="pagina-autenticacao">
      <form className="formulario" onSubmit={enviar}>
        <h1>Redefinir <span>senha</span></h1>
        <label>Token recebido
          <input value={token} onChange={(evento) => setToken(evento.target.value)} required />
        </label>
        <label>Nova senha
          <input type="password" value={novaSenha} onChange={(evento) => setNovaSenha(evento.target.value)} minLength={8} maxLength={72} required />
        </label>
        {sucesso && <p className="estado sucesso" role="status">Senha redefinida. Você já pode entrar.</p>}
        <Mensagem mensagem={mensagem} />
        <button className="botao principal largura-total" type="submit">Redefinir senha</button>
        <div className="links-formulario"><Link to="/login">Voltar ao login</Link></div>
      </form>
    </main>
  );
}
