import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { ItemCarrinho, Produto } from "../types";

const CHAVE_CARRINHO = "paoDoAmanhaCarrinho";

interface CartContextValue {
  itens: ItemCarrinho[];
  quantidade: number;
  subtotal: number;
  ultimoAdicionado: number | null;
  numeroAnimacao: number;
  adicionar: (produto: Produto) => void;
  alterarQuantidade: (idProduto: number, quantidade: number) => void;
  remover: (idProduto: number) => void;
  limpar: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function lerCarrinho(): ItemCarrinho[] {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_CARRINHO) || "[]") as ItemCarrinho[];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<ItemCarrinho[]>(lerCarrinho);
  const [ultimoAdicionado, setUltimoAdicionado] = useState<number | null>(null);
  const [numeroAnimacao, setNumeroAnimacao] = useState(0);

  function atualizar(proximos: ItemCarrinho[]) {
    localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(proximos));
    setItens(proximos);
  }

  function adicionar(produto: Produto) {
    const atual = itens.find((item) => item.idProduto === produto.idProduto);
    const preco = Number(produto.preco);
    if (atual) {
      atualizar(itens.map((item) =>
        item.idProduto === produto.idProduto
          ? { ...item, quantidade: item.quantidade + 1 }
          : item
      ));
    } else {
      atualizar([...itens, {
        idProduto: produto.idProduto,
        nome: produto.nome,
        preco,
        quantidade: 1
      }]);
    }
    setUltimoAdicionado(produto.idProduto);
    setNumeroAnimacao((valor) => valor + 1);
  }

  function alterarQuantidade(idProduto: number, quantidade: number) {
    if (quantidade <= 0) {
      remover(idProduto);
      return;
    }
    atualizar(itens.map((item) =>
      item.idProduto === idProduto ? { ...item, quantidade } : item
    ));
  }

  function remover(idProduto: number) {
    atualizar(itens.filter((item) => item.idProduto !== idProduto));
  }

  function limpar() {
    atualizar([]);
  }

  const valor = useMemo(() => ({
    itens,
    quantidade: itens.reduce((total, item) => total + item.quantidade, 0),
    subtotal: itens.reduce((total, item) => total + item.preco * item.quantidade, 0),
    ultimoAdicionado,
    numeroAnimacao,
    adicionar,
    alterarQuantidade,
    remover,
    limpar
  }), [itens]);

  return <CartContext.Provider value={valor}>{children}</CartContext.Provider>;
}

export function useCart() {
  const contexto = useContext(CartContext);
  if (!contexto) throw new Error("useCart deve ser usado dentro de CartProvider.");
  return contexto;
}
