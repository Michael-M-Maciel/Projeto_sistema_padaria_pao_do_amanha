import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest, ApiError } from "../api";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import type { CoberturaCep, CriarPedidoPayload, LojaStatus, Pedido, Produto } from "../types";

const CHAVE_ENDERECO = "paoDoAmanhaEndereco";

interface EnderecoSalvo {
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string;
  referencia: string;
  pagamento: CriarPedidoPayload["formaPagamento"];
  troco: string;
}

function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function lerEndereco(): EnderecoSalvo {
  const vazio: EnderecoSalvo = {
    cep: "",
    logradouro: "",
    numero: "",
    complemento: "",
    referencia: "",
    pagamento: "PIX",
    troco: ""
  };
  try {
    return { ...vazio, ...JSON.parse(sessionStorage.getItem(CHAVE_ENDERECO) || "{}") };
  } catch {
    return vazio;
  }
}

function atualizarCep(valor: string) {
  const numeros = valor.replace(/\D/g, "").slice(0, 8);
  return numeros.length > 5 ? `${numeros.slice(0, 5)}-${numeros.slice(5)}` : numeros;
}

export function CartPage() {
  const enderecoInicial = lerEndereco();
  const { itens, subtotal, alterarQuantidade, remover, limpar } = useCart();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [cep, setCep] = useState(enderecoInicial.cep);
  const [logradouro, setLogradouro] = useState(enderecoInicial.logradouro);
  const [numero, setNumero] = useState(enderecoInicial.numero);
  const [complemento, setComplemento] = useState(enderecoInicial.complemento);
  const [referencia, setReferencia] = useState(enderecoInicial.referencia);
  const [pagamento, setPagamento] = useState<CriarPedidoPayload["formaPagamento"]>(enderecoInicial.pagamento);
  const [troco, setTroco] = useState(enderecoInicial.troco);
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [loja, setLoja] = useState<LojaStatus | null>(null);
  const [esgotados, setEsgotados] = useState<number[]>([]);

  const frete = itens.length > 0 ? 5 : 0;
  const total = subtotal + frete;

  useEffect(() => {
    const salvo: EnderecoSalvo = { cep, logradouro, numero, complemento, referencia, pagamento, troco };
    sessionStorage.setItem(CHAVE_ENDERECO, JSON.stringify(salvo));
  }, [cep, logradouro, numero, complemento, referencia, pagamento, troco]);

  useEffect(() => {
    apiRequest<LojaStatus>("/loja")
      .then(setLoja)
      .catch(() => setLoja(null));
  }, []);

  useEffect(() => {
    apiRequest<Produto[]>("/catalogo")
      .then((produtos) => {
        const ativos = new Set(produtos.map((produto) => produto.idProduto));
        setEsgotados(itens.filter((item) => !ativos.has(item.idProduto)).map((item) => item.idProduto));
      })
      .catch(() => setEsgotados([]));
  }, [itens]);

  async function finalizar(evento: FormEvent) {
    evento.preventDefault();
    setMensagem("");

    if (itens.length === 0) {
      setMensagem("Adicione pelo menos um produto antes de fechar o pedido.");
      return;
    }
    if (esgotados.length > 0) {
      setMensagem("Há um item esgotado na sacola. Remova esse produto para continuar.");
      return;
    }
    if (subtotal < 15) {
      setMensagem("O pedido mínimo é de R$ 15,00, sem contar o frete.");
      return;
    }
    if (!/^\d{5}-\d{3}$/.test(cep)) {
      setMensagem("Informe um CEP válido com 8 dígitos.");
      return;
    }
    if (!logradouro.trim() || !numero.trim()) {
      setMensagem("Informe o logradouro e o número da entrega.");
      return;
    }
    if (pagamento === "DINHEIRO" && Number(troco) < total) {
      setMensagem(`Para pagar em dinheiro, o troco deve ser de pelo menos ${formatarMoeda(total)}.`);
      return;
    }
    if (loja && !loja.aberta) {
      setMensagem(loja.mensagem);
      return;
    }

    try {
      const cobertura = await apiRequest<CoberturaCep>(`/loja/cobertura?cep=${encodeURIComponent(cep)}`);
      if (!cobertura.atendido) {
        setMensagem(cobertura.mensagem);
        return;
      }
    } catch (erro) {
      setMensagem(erro instanceof Error ? erro.message : "Não foi possível conferir o CEP.");
      return;
    }

    if (!token) {
      navigate("/login", { state: { from: "/carrinho" } });
      return;
    }

    const payload: CriarPedidoPayload = {
      cepEntrega: cep,
      logradouro,
      numero,
      complemento: complemento || undefined,
      pontoReferencia: referencia || undefined,
      formaPagamento: pagamento,
      trocoPara: pagamento === "DINHEIRO" ? Number(troco) : null,
      itens: itens.map((item) => ({
        idProduto: item.idProduto,
        quantidade: item.quantidade
      }))
    };

    setEnviando(true);
    try {
      const pedido = await apiRequest<Pedido>("/pedidos", {
        method: "POST",
        body: JSON.stringify(payload)
      }, token);
      limpar();
      sessionStorage.removeItem(CHAVE_ENDERECO);
      navigate(`/perfil?pedido=${pedido.idPedido}`);
    } catch (erro) {
      if (erro instanceof ApiError && erro.status === 401) {
        navigate("/login", { state: { from: "/carrinho" } });
        return;
      }
      setMensagem(erro instanceof Error ? erro.message : "Não foi possível criar o pedido.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="pagina-carrinho">
      <div className={`aviso-funcionamento ${loja && !loja.aberta ? "fechado" : ""}`}>
        {loja?.mensagem ?? "Conferindo o horário de funcionamento..."}
      </div>

      <header className="cabecalho-pagina-carrinho">
        <Link to="/cardapio">← Voltar ao cardápio</Link>
        <h1>SEU CARRINHO <span>DE COMPRAS</span></h1>
      </header>

      {itens.length === 0 ? (
        <section className="carrinho-vazio">
          <span aria-hidden="true">🛒</span>
          <h2>Seu carrinho está vazio</h2>
          <Link className="botao principal" to="/cardapio">Ver cardápio</Link>
        </section>
      ) : (
        <form className="conteudo-carrinho" onSubmit={finalizar} noValidate>
          <section className="lista-carrinho">
            {itens.map((item) => (
              <article className="item-carrinho" key={item.idProduto}>
                <div>
                  <strong>{item.nome}</strong>
                  <small>{formatarMoeda(item.preco)} cada</small>
                  {esgotados.includes(item.idProduto) && (
                    <small className="estado erro">Este item esgotou. Remova para continuar.</small>
                  )}
                </div>
                <div className="controles-item">
                  <button type="button" onClick={() => alterarQuantidade(item.idProduto, item.quantidade - 1)} aria-label={`Diminuir ${item.nome}`}>−</button>
                  <span>{item.quantidade}</span>
                  <button type="button" onClick={() => alterarQuantidade(item.idProduto, item.quantidade + 1)} aria-label={`Aumentar ${item.nome}`}>+</button>
                  <button type="button" onClick={() => remover(item.idProduto)}>Remover</button>
                </div>
              </article>
            ))}
          </section>

          <aside className="resumo-pedido">
            <h2>Resumo do pedido</h2>
            <label>CEP
              <input value={cep} onChange={(evento) => setCep(atualizarCep(evento.target.value))} placeholder="00000-000" maxLength={9} inputMode="numeric" />
            </label>
            <small>Entregamos em Jaboatão dos Guararapes, de 54000-000 a 54499-999.</small>
            <label>Logradouro
              <input value={logradouro} onChange={(evento) => setLogradouro(evento.target.value)} />
            </label>
            <label>Número
              <input value={numero} onChange={(evento) => setNumero(evento.target.value)} />
            </label>
            <label>Complemento
              <input value={complemento} onChange={(evento) => setComplemento(evento.target.value)} />
            </label>
            <label>Ponto de referência
              <input value={referencia} onChange={(evento) => setReferencia(evento.target.value)} />
            </label>
            <label>Forma de pagamento
              <select value={pagamento} onChange={(evento) => setPagamento(evento.target.value as CriarPedidoPayload["formaPagamento"])}>
                <option value="PIX">Pix</option>
                <option value="CREDITO">Cartão de crédito</option>
                <option value="DEBITO">Cartão de débito</option>
                <option value="DINHEIRO">Dinheiro</option>
              </select>
            </label>
            {pagamento === "DINHEIRO" && (
              <label>Troco para
                <input type="number" min="0" step="0.01" value={troco} onChange={(evento) => setTroco(evento.target.value)} />
              </label>
            )}

            <p><span>Subtotal:</span> <strong>{formatarMoeda(subtotal)}</strong></p>
            <p><span>Frete:</span> <strong>{formatarMoeda(frete)}</strong></p>
            <p className="total"><span>Total:</span> <strong>{formatarMoeda(total)}</strong></p>
            {mensagem && <p className="estado erro" role="alert">{mensagem}</p>}
            <button className="botao principal largura-total" type="submit" disabled={enviando || Boolean(loja && !loja.aberta)}>
              {enviando ? "Enviando..." : loja && !loja.aberta ? "Padaria fechada" : "Fechar pedido"}
            </button>
            <small>Pedido mínimo de R$ 15,00, sem incluir o frete.</small>
          </aside>
        </form>
      )}
    </section>
  );
}
