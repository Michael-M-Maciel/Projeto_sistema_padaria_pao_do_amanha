import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest, ApiError } from "../api";
import { useAuth } from "../contexts/AuthContext";
import type { PedidoGerente, Produto } from "../types";
import "./DashboardPage.css";

type Status = PedidoGerente["status"];
type Aba = "PEDIDOS" | "ESTOQUE";

const INTERVALO_ATUALIZACAO_MS = 30000;

const proximosStatus: Record<Status, Status[]> = {
  RECEBIDO: ["EM_PREPARACAO", "CANCELADO"],
  EM_PREPARACAO: ["SAIU_PARA_ENTREGA", "CANCELADO"],
  SAIU_PARA_ENTREGA: ["ENTREGUE"],
  ENTREGUE: [],
  CANCELADO: []
};

const rotulosStatus: Record<Status, string> = {
  RECEBIDO: "Recebido",
  EM_PREPARACAO: "Em preparação",
  SAIU_PARA_ENTREGA: "Saiu para entrega",
  ENTREGUE: "Entregue",
  CANCELADO: "Cancelado"
};

const rotulosPagamento: Record<PedidoGerente["formaPagamento"], string> = {
  PIX: "Pix",
  CREDITO: "Cartão de crédito",
  DEBITO: "Cartão de débito",
  DINHEIRO: "Dinheiro"
};

const acaoPrincipal: Partial<Record<Status, { proximo: Status; rotulo: string }>> = {
  RECEBIDO: { proximo: "EM_PREPARACAO", rotulo: "Aceitar pedido" },
  EM_PREPARACAO: { proximo: "SAIU_PARA_ENTREGA", rotulo: "Saiu para entrega" },
  SAIU_PARA_ENTREGA: { proximo: "ENTREGUE", rotulo: "Confirmar entrega" }
};

const colunas: Array<{ chave: string; titulo: string; status: Status[]; vazio: string }> = [
  { chave: "novos", titulo: "Novos", status: ["RECEBIDO"], vazio: "Nenhum pedido novo." },
  { chave: "preparo", titulo: "Em preparo", status: ["EM_PREPARACAO"], vazio: "Nada sendo preparado." },
  { chave: "entrega", titulo: "Saiu para entrega", status: ["SAIU_PARA_ENTREGA"], vazio: "Nenhuma entrega em rota." },
  { chave: "finalizados", titulo: "Finalizados", status: ["ENTREGUE", "CANCELADO"], vazio: "Nenhum pedido finalizado." }
];

const LIMITE_FINALIZADOS = 8;

function formatarMoeda(valor: number | string) {
  return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatarHora(data: Date | string) {
  const d = typeof data === "string" ? new Date(data) : data;
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function minutosDesde(dataHora: string, agora: number) {
  const inicio = new Date(dataHora).getTime();
  if (Number.isNaN(inicio)) return 0;
  return Math.max(0, Math.floor((agora - inicio) / 60000));
}

function textoTempo(minutos: number) {
  if (minutos < 1) return "agora";
  if (minutos < 60) return `há ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return resto === 0 ? `há ${horas} h` : `há ${horas} h ${resto} min`;
}

function urgencia(status: Status, minutos: number): "" | "atencao" | "urgente" {
  if (status === "RECEBIDO") return minutos >= 20 ? "urgente" : minutos >= 10 ? "atencao" : "";
  if (status === "EM_PREPARACAO") return minutos >= 45 ? "urgente" : minutos >= 30 ? "atencao" : "";
  return "";
}

function mesmoDia(dataHora: string, referencia: Date) {
  const d = new Date(dataHora);
  return (
    d.getFullYear() === referencia.getFullYear() &&
    d.getMonth() === referencia.getMonth() &&
    d.getDate() === referencia.getDate()
  );
}

interface PedidoCardProps {
  pedido: PedidoGerente;
  agora: number;
  ocupado: boolean;
  onMudarStatus: (idPedido: number, status: Status, codigoEntrega?: string) => Promise<string | null>;
}

function PedidoCard({ pedido, agora, ocupado, onMudarStatus }: PedidoCardProps) {
  const [expandido, setExpandido] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [confirmandoEntrega, setConfirmandoEntrega] = useState(false);
  const [codigo, setCodigo] = useState("");
  const [erroCodigo, setErroCodigo] = useState("");

  const finalizado = pedido.status === "ENTREGUE" || pedido.status === "CANCELADO";
  const minutos = minutosDesde(pedido.dataHora, agora);
  const nivel = finalizado ? "" : urgencia(pedido.status, minutos);
  const acao = acaoPrincipal[pedido.status];
  const podeCancelar = proximosStatus[pedido.status].includes("CANCELADO");
  const telefone = pedido.numeroCliente.replace(/\D/g, "");

  async function finalizarEntrega(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErroCodigo("");
    const erro = await onMudarStatus(pedido.idPedido, "ENTREGUE", codigo.trim());
    if (erro) setErroCodigo(erro);
  }

  return (
    <article className={`gestor-card gestor-card-${pedido.status.toLowerCase()}`}>
      <div className="gestor-card-topo">
        <strong>Pedido #{pedido.idPedido}</strong>
        {finalizado ? (
          <span className={`gestor-selo gestor-selo-${pedido.status.toLowerCase()}`}>
            {rotulosStatus[pedido.status]} · pedido às {formatarHora(pedido.dataHora)}
          </span>
        ) : (
          <span className={`gestor-tempo ${nivel ? `gestor-tempo-${nivel}` : ""}`}>
            {textoTempo(minutos)}
          </span>
        )}
      </div>

      <p className="gestor-cliente">{pedido.nomeCliente}</p>

      <ul className="gestor-itens">
        {pedido.itens.map((item, indice) => (
          <li key={`${item.idProduto}-${indice}`}>
            <span className="gestor-qtd">{item.quantidade}x</span>
            <span>{item.nomeProduto}</span>
          </li>
        ))}
      </ul>

      <div className="gestor-card-total">
        <span>{rotulosPagamento[pedido.formaPagamento] ?? pedido.formaPagamento}</span>
        <strong>{formatarMoeda(pedido.valorTotal)}</strong>
      </div>

      {expandido && (
        <div className="gestor-detalhes">
          <div>
            <span>Cliente</span>
            <p>
              {pedido.nomeCliente} ·{" "}
              <a href={`https://wa.me/${telefone}`} target="_blank" rel="noopener noreferrer">
                WhatsApp {pedido.numeroCliente}
              </a>
            </p>
          </div>
          <div>
            <span>Entregar em</span>
            <p>
              {pedido.logradouro}, {pedido.numero}
              {pedido.complemento ? ` - ${pedido.complemento}` : ""}
            </p>
            {pedido.cepEntrega && <p>CEP {pedido.cepEntrega}</p>}
            {pedido.pontoReferencia && <p>Ref.: {pedido.pontoReferencia}</p>}
          </div>
          <div>
            <span>Pagamento</span>
            <p>
              {rotulosPagamento[pedido.formaPagamento] ?? pedido.formaPagamento}
              {pedido.trocoPara !== undefined && pedido.trocoPara !== null &&
                ` · troco para ${formatarMoeda(pedido.trocoPara)}`}
            </p>
            <p>Taxa de entrega: {formatarMoeda(pedido.taxaEntrega)}</p>
          </div>
        </div>
      )}

      <button
        type="button"
        className="gestor-link-detalhes"
        aria-expanded={expandido}
        onClick={() => setExpandido((atual) => !atual)}
      >
        {expandido ? "Ocultar detalhes" : "Ver detalhes"}
      </button>

      {!finalizado && (
        <div className="gestor-card-acoes">
          {confirmandoEntrega ? (
            <form className="gestor-codigo" onSubmit={finalizarEntrega}>
              <label htmlFor={`codigo-${pedido.idPedido}`}>Código informado pelo cliente</label>
              <input
                id={`codigo-${pedido.idPedido}`}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={4}
                placeholder="0000"
                autoFocus
                value={codigo}
                onChange={(evento) => {
                  setCodigo(evento.target.value.replace(/\D/g, ""));
                  setErroCodigo("");
                }}
              />
              {erroCodigo && <p className="gestor-codigo-erro" role="alert">{erroCodigo}</p>}
              <button type="submit" className="gestor-botao-principal" disabled={ocupado}>
                {ocupado ? "Confirmando..." : "Finalizar entrega"}
              </button>
              <button
                type="button"
                className="gestor-botao-sec"
                disabled={ocupado}
                onClick={() => {
                  setConfirmandoEntrega(false);
                  setCodigo("");
                  setErroCodigo("");
                }}
              >
                Voltar
              </button>
            </form>
          ) : confirmando ? (
            <>
              <button
                type="button"
                className="gestor-botao-perigo"
                disabled={ocupado}
                onClick={() => {
                  setConfirmando(false);
                  onMudarStatus(pedido.idPedido, "CANCELADO");
                }}
              >
                Confirmar cancelamento
              </button>
              <button type="button" className="gestor-botao-sec" onClick={() => setConfirmando(false)}>
                Voltar
              </button>
            </>
          ) : (
            <>
              {acao && (
                <button
                  type="button"
                  className="gestor-botao-principal"
                  disabled={ocupado}
                  onClick={() =>
                    acao.proximo === "ENTREGUE"
                      ? setConfirmandoEntrega(true)
                      : onMudarStatus(pedido.idPedido, acao.proximo)
                  }
                >
                  {ocupado ? "Atualizando..." : acao.rotulo}
                </button>
              )}
              {podeCancelar && (
                <button
                  type="button"
                  className="gestor-botao-sec"
                  disabled={ocupado}
                  onClick={() => setConfirmando(true)}
                >
                  {pedido.status === "RECEBIDO" ? "Recusar" : "Cancelar"}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </article>
  );
}

export function DashboardPage() {
  const { token, sair } = useAuth();
  const navigate = useNavigate();
  const [pedidos, setPedidos] = useState<PedidoGerente[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [mensagem, setMensagem] = useState("");
  const [aviso, setAviso] = useState("");
  const [aba, setAba] = useState<Aba>("PEDIDOS");
  const [busca, setBusca] = useState("");
  const [buscaProduto, setBuscaProduto] = useState("");
  const [categoria, setCategoria] = useState("TODAS");
  const [carregando, setCarregando] = useState(true);
  const [atualizandoLista, setAtualizandoLista] = useState(false);
  const [ultimaAtualizacao, setUltimaAtualizacao] = useState<Date | null>(null);
  const [agora, setAgora] = useState(() => Date.now());
  const [pedidoOcupado, setPedidoOcupado] = useState<number | null>(null);
  const [verTodosFinalizados, setVerTodosFinalizados] = useState(false);
  const idsConhecidos = useRef<Set<number> | null>(null);

  const tratarSessaoExpirada = useCallback((erro: unknown) => {
    if (erro instanceof ApiError && erro.status === 401) {
      sair();
      navigate("/login", { replace: true });
      return true;
    }
    return false;
  }, [sair, navigate]);

  const carregarPedidos = useCallback(async (silencioso: boolean) => {
    if (!token) return;
    if (!silencioso) setAtualizandoLista(true);
    try {
      const dados = await apiRequest<PedidoGerente[]>("/gerente/pedidos", {}, token);

      if (idsConhecidos.current) {
        const conhecidos = idsConhecidos.current;
        const novos = dados.filter((p) => p.status === "RECEBIDO" && !conhecidos.has(p.idPedido));
        if (novos.length > 0) {
          setAviso(novos.length === 1 ? "Chegou 1 novo pedido!" : `Chegaram ${novos.length} novos pedidos!`);
        }
      }
      idsConhecidos.current = new Set(dados.map((p) => p.idPedido));

      setPedidos(dados);
      setUltimaAtualizacao(new Date());
      setAgora(Date.now());
      if (!silencioso) setMensagem("");
    } catch (erro) {
      if (tratarSessaoExpirada(erro)) return;
      if (!silencioso) {
        setMensagem(
          erro instanceof ApiError && erro.status === 403
            ? "Acesso permitido somente para gerentes."
            : "Não foi possível carregar o painel."
        );
      }
    } finally {
      if (!silencioso) setAtualizandoLista(false);
      setCarregando(false);
    }
  }, [token, tratarSessaoExpirada]);

  useEffect(() => {
    carregarPedidos(false);
    const intervalo = window.setInterval(() => carregarPedidos(true), INTERVALO_ATUALIZACAO_MS);
    return () => window.clearInterval(intervalo);
  }, [carregarPedidos]);

  useEffect(() => {
    if (!token) return;
    apiRequest<Produto[]>("/gerente/produtos", {}, token)
      .then(setProdutos)
      .catch((erro) => {
        if (tratarSessaoExpirada(erro)) return;
        setMensagem("Não foi possível carregar o cardápio.");
      });
  }, [token, tratarSessaoExpirada]);

  useEffect(() => {
    if (!aviso) return;
    const temporizador = window.setTimeout(() => setAviso(""), 10000);
    return () => window.clearTimeout(temporizador);
  }, [aviso]);

  // Retorna a mensagem de erro (ou null em caso de sucesso).
  // Ao confirmar entrega com código, o erro é mostrado no próprio card.
  async function atualizarStatus(
    idPedido: number,
    status: Status,
    codigoEntrega?: string
  ): Promise<string | null> {
    setMensagem("");
    setPedidoOcupado(idPedido);
    try {
      const pedido = await apiRequest<PedidoGerente>(
        `/gerente/pedidos/${idPedido}/status`,
        {
          method: "PATCH",
          body: JSON.stringify(codigoEntrega ? { status, codigoEntrega } : { status })
        },
        token || undefined
      );
      setPedidos((atuais) =>
        atuais.map((item) => item.idPedido === idPedido ? pedido : item)
      );
      return null;
    } catch (erro) {
      if (tratarSessaoExpirada(erro)) return null;
      const texto = erro instanceof Error ? erro.message : "Não foi possível atualizar o pedido.";
      if (codigoEntrega === undefined) setMensagem(texto);
      return texto;
    } finally {
      setPedidoOcupado(null);
    }
  }

  async function atualizarEstoque(idProduto: number, disponivel: boolean) {
    setMensagem("");
    try {
      await apiRequest<Produto>(
        `/gerente/produtos/${idProduto}/estoque`,
        { method: "PATCH", body: JSON.stringify({ disponivel }) },
        token || undefined
      );
      setProdutos((atuais) =>
        atuais.map((produto) =>
          produto.idProduto === idProduto
            ? { ...produto, disponivelEstoque: disponivel }
            : produto
        )
      );
    } catch (erro) {
      if (tratarSessaoExpirada(erro)) return;
      setMensagem(erro instanceof Error ? erro.message : "Não foi possível atualizar o estoque.");
    }
  }

  const indicadores = useMemo(() => {
    const hoje = new Date(agora);
    const deHoje = pedidos.filter((p) => mesmoDia(p.dataHora, hoje));
    return {
      novos: pedidos.filter((p) => p.status === "RECEBIDO").length,
      preparo: pedidos.filter((p) => p.status === "EM_PREPARACAO").length,
      entrega: pedidos.filter((p) => p.status === "SAIU_PARA_ENTREGA").length,
      entreguesHoje: deHoje.filter((p) => p.status === "ENTREGUE").length,
      vendasHoje: deHoje
        .filter((p) => p.status !== "CANCELADO")
        .reduce((soma, p) => soma + Number(p.valorTotal), 0)
    };
  }, [pedidos, agora]);

  const pedidosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return pedidos;
    const somenteDigitos = termo.replace(/\D/g, "");
    return pedidos.filter(
      (p) =>
        p.nomeCliente.toLowerCase().includes(termo) ||
        (somenteDigitos !== "" && String(p.idPedido) === somenteDigitos)
    );
  }, [pedidos, busca]);

  const categorias = useMemo(
    () => ["TODAS", ...Array.from(new Set(produtos.map((p) => p.categoria))).sort()],
    [produtos]
  );

  const produtosFiltrados = useMemo(() => {
    const termo = buscaProduto.trim().toLowerCase();
    return produtos.filter(
      (p) =>
        (categoria === "TODAS" || p.categoria === categoria) &&
        (!termo || p.nome.toLowerCase().includes(termo))
    );
  }, [produtos, buscaProduto, categoria]);

  const disponiveis = produtos.filter((p) => p.disponivelEstoque).length;

  return (
    <section className="gestor-pagina">
      <header className="gestor-topo">
        <div>
          <h1>Painel do <span>gerente</span></h1>
          <p className="gestor-sub">
            {ultimaAtualizacao
              ? `Atualizado às ${formatarHora(ultimaAtualizacao)} · atualiza sozinho a cada 30 s`
              : "Carregando pedidos..."}
          </p>
        </div>

        <div className="gestor-topo-acoes">
          <div className="gestor-abas" role="tablist" aria-label="Seções do painel">
            <button
              type="button"
              role="tab"
              aria-selected={aba === "PEDIDOS"}
              className={aba === "PEDIDOS" ? "ativo" : ""}
              onClick={() => setAba("PEDIDOS")}
            >
              Pedidos
              {indicadores.novos > 0 && <em>{indicadores.novos}</em>}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={aba === "ESTOQUE"}
              className={aba === "ESTOQUE" ? "ativo" : ""}
              onClick={() => setAba("ESTOQUE")}
            >
              Cardápio e estoque
            </button>
          </div>
          <button
            type="button"
            className="gestor-atualizar"
            onClick={() => carregarPedidos(false)}
            disabled={atualizandoLista}
          >
            {atualizandoLista ? "Atualizando..." : "Atualizar"}
          </button>
        </div>
      </header>

      {mensagem && <p className="gestor-alerta gestor-alerta-erro" role="alert">{mensagem}</p>}
      {aviso && (
        <p className="gestor-alerta gestor-alerta-novo" role="status">
          <span>{aviso}</span>
          <button type="button" onClick={() => setAviso("")} aria-label="Fechar aviso">×</button>
        </p>
      )}

      <div className="gestor-indicadores">
        <article className="destaque">
          <span>Novos</span>
          <strong>{indicadores.novos}</strong>
        </article>
        <article>
          <span>Em preparo</span>
          <strong>{indicadores.preparo}</strong>
        </article>
        <article>
          <span>Em entrega</span>
          <strong>{indicadores.entrega}</strong>
        </article>
        <article>
          <span>Entregues hoje</span>
          <strong>{indicadores.entreguesHoje}</strong>
        </article>
        <article>
          <span>Vendas de hoje</span>
          <strong>{formatarMoeda(indicadores.vendasHoje)}</strong>
        </article>
      </div>

      {aba === "PEDIDOS" ? (
        <>
          <div className="gestor-barra">
            <input
              type="search"
              placeholder="Buscar por nome do cliente ou nº do pedido"
              value={busca}
              onChange={(evento) => setBusca(evento.target.value)}
              aria-label="Buscar pedidos"
            />
          </div>

          {carregando ? (
            <p className="gestor-vazio-geral">Carregando pedidos...</p>
          ) : (
            <div className="gestor-quadro">
              {colunas.map((coluna) => {
                const doStatus = pedidosFiltrados.filter((p) => coluna.status.includes(p.status));
                const ordenados = [...doStatus].sort((a, b) => {
                  const diferenca = new Date(a.dataHora).getTime() - new Date(b.dataHora).getTime();
                  const resultado = diferenca || a.idPedido - b.idPedido;
                  return coluna.chave === "finalizados" ? -resultado : resultado;
                });
                const limitar = coluna.chave === "finalizados" && !verTodosFinalizados;
                const visiveis = limitar ? ordenados.slice(0, LIMITE_FINALIZADOS) : ordenados;

                return (
                  <section className={`gestor-coluna gestor-coluna-${coluna.chave}`} key={coluna.chave}>
                    <header className="gestor-coluna-topo">
                      <h2>{coluna.titulo}</h2>
                      <span>{doStatus.length}</span>
                    </header>

                    <div className="gestor-coluna-lista">
                      {visiveis.length === 0 ? (
                        <p className="gestor-coluna-vazio">{coluna.vazio}</p>
                      ) : (
                        visiveis.map((pedido) => (
                          <PedidoCard
                            key={pedido.idPedido}
                            pedido={pedido}
                            agora={agora}
                            ocupado={pedidoOcupado === pedido.idPedido}
                            onMudarStatus={atualizarStatus}
                          />
                        ))
                      )}

                      {coluna.chave === "finalizados" && ordenados.length > LIMITE_FINALIZADOS && (
                        <button
                          type="button"
                          className="gestor-ver-mais"
                          onClick={() => setVerTodosFinalizados((atual) => !atual)}
                        >
                          {verTodosFinalizados
                            ? "Mostrar menos"
                            : `Ver todos (${ordenados.length})`}
                        </button>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="gestor-barra gestor-barra-estoque">
            <input
              type="search"
              placeholder="Buscar produto"
              value={buscaProduto}
              onChange={(evento) => setBuscaProduto(evento.target.value)}
              aria-label="Buscar produto"
            />
            <div className="gestor-categorias">
              {categorias.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={categoria === item ? "ativo" : ""}
                  onClick={() => setCategoria(item)}
                >
                  {item === "TODAS" ? "Todas" : item}
                </button>
              ))}
            </div>
          </div>

          <p className="gestor-resumo-estoque">
            {disponiveis} de {produtos.length} produtos disponíveis no cardápio
          </p>

          <div className="gestor-produtos">
            {produtosFiltrados.map((produto) => (
              <article
                className={`gestor-produto ${produto.disponivelEstoque ? "" : "esgotado"}`}
                key={produto.idProduto}
              >
                <div>
                  <strong>{produto.nome}</strong>
                  <span>{produto.categoria} · {formatarMoeda(produto.preco)}</span>
                </div>
                <div className="gestor-produto-controle">
                  <span className={produto.disponivelEstoque ? "ok" : "off"}>
                    {produto.disponivelEstoque ? "Disponível" : "Esgotado"}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={produto.disponivelEstoque}
                    aria-label={`${produto.disponivelEstoque ? "Desativar" : "Ativar"} ${produto.nome}`}
                    className="gestor-chave"
                    onClick={() => atualizarEstoque(produto.idProduto, !produto.disponivelEstoque)}
                  >
                    <i />
                  </button>
                </div>
              </article>
            ))}
            {produtosFiltrados.length === 0 && (
              <p className="gestor-vazio-geral">Nenhum produto encontrado.</p>
            )}
          </div>
        </>
      )}
    </section>
  );
}
