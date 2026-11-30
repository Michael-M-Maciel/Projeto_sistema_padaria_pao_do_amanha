import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { apiRequest, ApiError } from "../api";
import { useAuth } from "../contexts/AuthContext";
import type { Pedido, Usuario } from "../types";
import "./ProfilePage.css";

function formatarMoeda(valor: number | string) {
  return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatarTelefone(numero: string) {
  const digitos = numero.replace(/\D/g, "");
  const local = digitos.startsWith("55") && digitos.length > 11 ? digitos.slice(2) : digitos;
  if (local.length === 11) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
  }
  if (local.length === 10) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`;
  }
  return numero;
}

function formatarData(dataHora: string) {
  const data = new Date(dataHora);
  if (Number.isNaN(data.getTime())) return "";
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (primeira + ultima).toUpperCase();
}

const ROTULO_STATUS: Record<Pedido["status"], string> = {
  RECEBIDO: "Recebido",
  EM_PREPARACAO: "Em preparação",
  SAIU_PARA_ENTREGA: "Saiu para entrega",
  ENTREGUE: "Entregue",
  CANCELADO: "Cancelado"
};

const ROTULO_PERFIL: Record<string, string> = {
  GERENTE: "Gerente",
  FUNCIONARIO: "Funcionário",
  ENTREGADOR: "Entregador",
  CLIENTE: "Cliente"
};

const ROTULO_PAGAMENTO: Record<Pedido["formaPagamento"], string> = {
  PIX: "Pix",
  CREDITO: "Cartão de crédito",
  DEBITO: "Cartão de débito",
  DINHEIRO: "Dinheiro"
};

const ETAPAS: Array<Pedido["status"]> = ["RECEBIDO", "EM_PREPARACAO", "SAIU_PARA_ENTREGA", "ENTREGUE"];

type Filtro = "TODOS" | "ANDAMENTO" | "ENTREGUE" | "CANCELADO";

const FILTROS: Array<{ valor: Filtro; rotulo: string }> = [
  { valor: "TODOS", rotulo: "Todos" },
  { valor: "ANDAMENTO", rotulo: "Em andamento" },
  { valor: "ENTREGUE", rotulo: "Entregues" },
  { valor: "CANCELADO", rotulo: "Cancelados" }
];

function emAndamento(pedido: Pedido) {
  return pedido.status !== "ENTREGUE" && pedido.status !== "CANCELADO";
}

export function ProfilePage() {
  const { token, sair } = useAuth();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [mensagem, setMensagem] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("TODOS");
  const [aberto, setAberto] = useState<number | null>(null);
  const [editando, setEditando] = useState(false);
  const [nomeEdicao, setNomeEdicao] = useState("");
  const [salvandoNome, setSalvandoNome] = useState(false);
  const [erroNome, setErroNome] = useState("");
  const [avisoNome, setAvisoNome] = useState("");
  const [confirmando, setConfirmando] = useState<number | null>(null);
  const [parametros] = useSearchParams();
  const pedidoNovoId = Number(parametros.get("pedido")) || null;
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) return;
    apiRequest<Usuario>("/usuarios/me", {}, token)
      .then(setUsuario)
      .catch((erro: Error) => {
        if (erro instanceof ApiError && erro.status === 401) {
          sair();
          navigate("/login", { replace: true });
          return;
        }
        setMensagem(erro.message);
      });
  }, [token, navigate, sair]);

  useEffect(() => {
    if (!token) return;
    const autorizacao = token;
    let ativo = true;

    async function carregarPedidos() {
      try {
        const dadosPedidos = await apiRequest<Pedido[]>("/pedidos", {}, autorizacao);
        if (ativo) setPedidos(dadosPedidos);
      } catch (erro) {
        if (!ativo) return;
        if (erro instanceof ApiError && erro.status === 401) {
          sair();
          navigate("/login", { replace: true });
        }
      }
    }

    carregarPedidos();
    const intervalo = window.setInterval(carregarPedidos, 5000);
    return () => {
      ativo = false;
      window.clearInterval(intervalo);
    };
  }, [token, navigate, sair]);

  useEffect(() => {
    if (pedidoNovoId) setAberto(pedidoNovoId);
  }, [pedidoNovoId]);

  async function cancelar(idPedido: number) {
    setMensagem("");
    try {
      await apiRequest(`/pedidos/${idPedido}/cancelar`, { method: "PATCH" }, token || undefined);
      setConfirmando(null);
      setPedidos((atuais) =>
        atuais.map((pedido) =>
          pedido.idPedido === idPedido ? { ...pedido, status: "CANCELADO" } : pedido
        )
      );
    } catch (erro) {
      setMensagem(erro instanceof Error ? erro.message : "Não foi possível cancelar o pedido.");
    }
  }

  function iniciarEdicao() {
    if (!usuario) return;
    setNomeEdicao(usuario.nome);
    setErroNome("");
    setAvisoNome("");
    setEditando(true);
  }

  function cancelarEdicao() {
    setEditando(false);
    setErroNome("");
  }

  async function salvarNome(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const nomeLimpo = nomeEdicao.trim();
    setErroNome("");
    setAvisoNome("");

    if (!nomeLimpo) {
      setErroNome("Informe seu nome.");
      return;
    }
    if (usuario && nomeLimpo === usuario.nome) {
      setEditando(false);
      return;
    }

    setSalvandoNome(true);
    try {
      const atualizado = await apiRequest<Usuario>(
        "/usuarios/me",
        { method: "PATCH", body: JSON.stringify({ nome: nomeLimpo }) },
        token || undefined
      );
      setUsuario(atualizado);
      setEditando(false);
      setAvisoNome("Nome atualizado com sucesso.");
    } catch (erro) {
      if (erro instanceof ApiError && erro.status === 401) {
        sair();
        navigate("/login", { replace: true });
        return;
      }
      setErroNome(erro instanceof Error ? erro.message : "Não foi possível atualizar o nome.");
    } finally {
      setSalvandoNome(false);
    }
  }

  const resumo = useMemo(() => {
    const validos = pedidos.filter((pedido) => pedido.status !== "CANCELADO");
    return {
      total: pedidos.length,
      andamento: pedidos.filter(emAndamento).length,
      gasto: validos.reduce((soma, pedido) => soma + Number(pedido.valorTotal), 0)
    };
  }, [pedidos]);

  const pedidosVisiveis = useMemo(() => {
    const ordenados = [...pedidos].sort(
      (a, b) => new Date(b.dataHora).getTime() - new Date(a.dataHora).getTime() || b.idPedido - a.idPedido
    );
    if (filtro === "ANDAMENTO") return ordenados.filter(emAndamento);
    if (filtro === "ENTREGUE") return ordenados.filter((pedido) => pedido.status === "ENTREGUE");
    if (filtro === "CANCELADO") return ordenados.filter((pedido) => pedido.status === "CANCELADO");
    return ordenados;
  }, [pedidos, filtro]);

  const pedidoNovo = pedidos.find((pedido) => pedido.idPedido === pedidoNovoId);
  const pedidoCriado = Boolean(pedidoNovo && pedidoNovo.status === "RECEBIDO");

  return (
    <section className="perfil-pagina">
      {pedidoCriado && pedidoNovo && (
        <p className="perfil-aviso perfil-aviso-sucesso" role="status">
          Pedido #{pedidoNovo.idPedido} criado. Total {formatarMoeda(pedidoNovo.valorTotal)}. Acompanhe a etapa abaixo.
        </p>
      )}
      {mensagem && <p className="perfil-aviso perfil-aviso-erro" role="alert">{mensagem}</p>}

      <aside className="perfil-lateral">
        <div className="perfil-cartao">
          <div className="perfil-capa" aria-hidden="true" />
          <div className="perfil-avatar" aria-hidden="true">
            {usuario ? iniciais(usuario.nome) : "·"}
          </div>

          <div className="perfil-cartao-corpo">
            <h1 className="perfil-titulo">Meu <span>perfil</span></h1>

            {usuario ? (
              <>
                {editando ? (
                  <form className="perfil-edicao" onSubmit={salvarNome}>
                    <label htmlFor="perfil-nome-input">Seu nome</label>
                    <input
                      id="perfil-nome-input"
                      type="text"
                      value={nomeEdicao}
                      maxLength={100}
                      autoFocus
                      autoComplete="name"
                      onChange={(evento) => setNomeEdicao(evento.target.value)}
                      onKeyDown={(evento) => {
                        if (evento.key === "Escape") cancelarEdicao();
                      }}
                    />
                    <div className="perfil-edicao-acoes">
                      <button type="submit" className="perfil-salvar" disabled={salvandoNome}>
                        {salvandoNome ? "Salvando..." : "Salvar"}
                      </button>
                      <button
                        type="button"
                        className="perfil-cancelar-edicao"
                        onClick={cancelarEdicao}
                        disabled={salvandoNome}
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="perfil-nome-linha">
                    <p className="perfil-nome">{usuario.nome}</p>
                    <button
                      type="button"
                      className="perfil-editar"
                      onClick={iniciarEdicao}
                      aria-label="Editar nome"
                      title="Editar nome"
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                      </svg>
                    </button>
                  </div>
                )}

                {erroNome && <p className="perfil-edicao-msg perfil-edicao-erro" role="alert">{erroNome}</p>}
                {avisoNome && <p className="perfil-edicao-msg perfil-edicao-ok" role="status">{avisoNome}</p>}

                <span className="perfil-selo">
                  {ROTULO_PERFIL[usuario.perfil] ?? "Cliente"}
                </span>

                <dl className="perfil-dados">
                  <div>
                    <dt>E-mail</dt>
                    <dd>{usuario.email}</dd>
                  </div>
                  <div>
                    <dt>Telefone</dt>
                    <dd>{formatarTelefone(usuario.numero)}</dd>
                  </div>
                </dl>
              </>
            ) : (
              <p className="perfil-carregando">Carregando...</p>
            )}
          </div>
        </div>

        <Link className="botao principal perfil-voltar" to="/cardapio">
          Voltar ao cardápio
        </Link>
      </aside>

      <div className="perfil-conteudo">
        <div className="perfil-resumo">
          <article>
            <span>Pedidos</span>
            <strong>{resumo.total}</strong>
          </article>
          <article>
            <span>Em andamento</span>
            <strong>{resumo.andamento}</strong>
          </article>
          <article>
            <span>Total gasto</span>
            <strong>{formatarMoeda(resumo.gasto)}</strong>
          </article>
        </div>

        <div className="perfil-cabecalho-pedidos">
          <h2>Meus pedidos</h2>
          <div className="perfil-filtros" role="tablist" aria-label="Filtrar pedidos">
            {FILTROS.map((item) => (
              <button
                key={item.valor}
                type="button"
                role="tab"
                aria-selected={filtro === item.valor}
                className={filtro === item.valor ? "ativo" : ""}
                onClick={() => setFiltro(item.valor)}
              >
                {item.rotulo}
              </button>
            ))}
          </div>
        </div>

        {pedidosVisiveis.length === 0 ? (
          <div className="perfil-vazio">
            <p>
              {pedidos.length === 0
                ? "Você ainda não fez pedidos."
                : "Nenhum pedido encontrado neste filtro."}
            </p>
            {pedidos.length === 0 && (
              <Link className="botao principal" to="/cardapio">Fazer meu primeiro pedido</Link>
            )}
          </div>
        ) : (
          <div className="perfil-pedidos">
            {pedidosVisiveis.map((pedido) => {
              const expandido = aberto === pedido.idPedido;
              const etapaAtual = ETAPAS.indexOf(pedido.status);
              const quantidadeItens = pedido.itens?.reduce((soma, item) => soma + item.quantidade, 0) ?? 0;

              return (
                <article
                  className={`perfil-pedido status-${pedido.status.toLowerCase()}`}
                  key={pedido.idPedido}
                >
                  <div className="perfil-pedido-topo">
                    <div className="perfil-pedido-id">
                      <strong>Pedido #{pedido.idPedido}</strong>
                      <span>{formatarData(pedido.dataHora)}</span>
                    </div>
                    <span className={`perfil-status perfil-status-${pedido.status.toLowerCase()}`}>
                      {ROTULO_STATUS[pedido.status] ?? pedido.status.replace(/_/g, " ")}
                    </span>
                  </div>

                  {pedido.status !== "CANCELADO" && (
                    <ol className="perfil-etapas" aria-label="Andamento do pedido">
                      {ETAPAS.map((etapa, indice) => (
                        <li
                          key={etapa}
                          className={
                            indice < etapaAtual ? "feita" : indice === etapaAtual ? "atual" : ""
                          }
                        >
                          <i aria-hidden="true" />
                          <span>{ROTULO_STATUS[etapa]}</span>
                        </li>
                      ))}
                    </ol>
                  )}

                  {pedido.status === "SAIU_PARA_ENTREGA" && pedido.codigoEntrega && (
                    <div className="perfil-codigo" role="note">
                      <div>
                        <span>Código de entrega</span>
                        <p>Informe ao entregador somente quando receber o seu pedido.</p>
                      </div>
                      <strong aria-label={`Código ${pedido.codigoEntrega.split("").join(" ")}`}>
                        {pedido.codigoEntrega}
                      </strong>
                    </div>
                  )}

                  <div className="perfil-pedido-base">
                    <div className="perfil-pedido-info">
                      <span className="perfil-pedido-total">{formatarMoeda(pedido.valorTotal)}</span>
                      <span className="perfil-pedido-meta">
                        {ROTULO_PAGAMENTO[pedido.formaPagamento] ?? pedido.formaPagamento}
                        {quantidadeItens > 0 && (
                          <> · {quantidadeItens} {quantidadeItens === 1 ? "item" : "itens"}</>
                        )}
                      </span>
                    </div>

                    <div className="perfil-pedido-acoes">
                      <button
                        type="button"
                        className="perfil-botao-detalhes"
                        aria-expanded={expandido}
                        onClick={() => setAberto(expandido ? null : pedido.idPedido)}
                      >
                        {expandido ? "Ocultar detalhes" : "Ver detalhes"}
                      </button>
                      {pedido.status === "RECEBIDO" && confirmando === pedido.idPedido && (
                        <>
                          <button
                            type="button"
                            className="perfil-botao-cancelar"
                            onClick={() => cancelar(pedido.idPedido)}
                          >
                            Confirmar cancelamento
                          </button>
                          <button
                            type="button"
                            className="perfil-botao-detalhes"
                            onClick={() => setConfirmando(null)}
                          >
                            Voltar
                          </button>
                        </>
                      )}
                      {pedido.status === "RECEBIDO" && confirmando !== pedido.idPedido && (
                        <button
                          type="button"
                          className="perfil-botao-cancelar"
                          onClick={() => setConfirmando(pedido.idPedido)}
                        >
                          Cancelar pedido
                        </button>
                      )}
                    </div>
                  </div>

                  {expandido && (
                    <div className="perfil-detalhes">
                      {pedido.itens && pedido.itens.length > 0 && (
                        <ul className="perfil-itens">
                          {pedido.itens.map((item, indice) => (
                            <li key={item.idItem ?? item.idItemPedido ?? indice}>
                              <span>{item.quantidade}x {item.produto?.nome ?? "Produto"}</span>
                              {item.precoUnitario !== undefined && (
                                <span>{formatarMoeda(Number(item.precoUnitario) * item.quantidade)}</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="perfil-detalhes-linha">
                        <span>Taxa de entrega</span>
                        <span>{formatarMoeda(pedido.taxaEntrega)}</span>
                      </div>
                      {pedido.trocoPara !== undefined && pedido.trocoPara !== null && (
                        <div className="perfil-detalhes-linha">
                          <span>Troco para</span>
                          <span>{formatarMoeda(pedido.trocoPara)}</span>
                        </div>
                      )}

                      <div className="perfil-endereco">
                        <span>Entrega em</span>
                        <p>
                          {pedido.logradouro}, {pedido.numero}
                          {pedido.complemento ? ` - ${pedido.complemento}` : ""}
                          {pedido.cepEntrega ? ` · CEP ${pedido.cepEntrega}` : ""}
                        </p>
                        {pedido.pontoReferencia && <p>Ref.: {pedido.pontoReferencia}</p>}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
