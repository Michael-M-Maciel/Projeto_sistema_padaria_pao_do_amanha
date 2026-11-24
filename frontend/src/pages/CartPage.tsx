import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest, ApiError } from "../api";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import type { CriarPedidoPayload, Pedido } from "../types";

function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function CartPage() {
  const { itens, subtotal, alterarQuantidade, remover, limpar } = useCart();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [cep, setCep] = useState("");
  const [logradouro, setLogradouro] = useState("");
  const [numero, setNumero] = useState("");
  const [complemento, setComplemento] = useState("");
  const [referencia, setReferencia] = useState("");
  const [pagamento, setPagamento] = useState<CriarPedidoPayload["formaPagamento"]>("PIX");
  const [troco, setTroco] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);

  const frete = itens.length > 0 ? 5 : 0;
  const total = subtotal + frete;

  function atualizarCep(valor: string) {
    const numeros = valor.replace(/\D/g, "").slice(0, 8);
    setCep(numeros.length > 5 ? `${numeros.slice(0, 5)}-${numeros.slice(5)}` : numeros);
  }

  async function finalizar(evento: FormEvent) {
    evento.preventDefault();
    setMensagem("");

    if (!token) {
      navigate("/login", { state: { from: "/carrinho" } });
      return;
    }
    if (itens.length === 0) {
      setMensagem("Adicione pelo menos um produto antes de fechar o pedido.");
      return;
    }
    if (subtotal < 15) {
      setMensagem("O pedido mínimo é de R$ 15,00, sem contar o frete.");
      return;
    }
    if (!/^\d{5}-?\d{3}$/.test(cep)) {
      setMensagem("Informe um CEP válido com 8 dígitos.");
      return;
    }
    if (pagamento === "DINHEIRO" && Number(troco) < total) {
      setMensagem(`Para pagar em dinheiro, o troco deve ser de pelo menos ${formatarMoeda(total)}.`);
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
      await apiRequest<Pedido>("/pedidos", {
        method: "POST",
        body: JSON.stringify(payload)
      }, token);
      limpar();
      navigate("/perfil", { state: { pedidoCriado: true } });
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
      <div className="aviso-funcionamento">
        Estamos abertos! Entregas das 06h às 20h.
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
        <form className="conteudo-carrinho" onSubmit={finalizar}>
          <section className="lista-carrinho">
            {itens.map((item) => (
              <article className="item-carrinho" key={item.idProduto}>
                <div>
                  <strong>{item.nome}</strong>
                  <small>{formatarMoeda(item.preco)} cada</small>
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
              <input value={cep} onChange={(evento) => atualizarCep(evento.target.value)} placeholder="00000-000" maxLength={9} inputMode="numeric" required />
            </label>
            <label>Logradouro
              <input value={logradouro} onChange={(evento) => setLogradouro(evento.target.value)} required />
            </label>
            <label>Número
              <input value={numero} onChange={(evento) => setNumero(evento.target.value)} required />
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
                <input type="number" min="0" step="0.01" value={troco} onChange={(evento) => setTroco(evento.target.value)} required />
              </label>
            )}

            <p><span>Subtotal:</span> <strong>{formatarMoeda(subtotal)}</strong></p>
            <p><span>Frete:</span> <strong>{formatarMoeda(frete)}</strong></p>
            <p className="total"><span>Total:</span> <strong>{formatarMoeda(total)}</strong></p>
            {mensagem && <p className="estado erro" role="alert">{mensagem}</p>}
            <button className="botao principal largura-total" type="submit" disabled={enviando}>
              {enviando ? "Enviando..." : "Fechar pedido"}
            </button>
            <small>Pedido mínimo de R$ 15,00, sem incluir o frete.</small>
          </aside>
        </form>
      )}
    </section>
  );
}
