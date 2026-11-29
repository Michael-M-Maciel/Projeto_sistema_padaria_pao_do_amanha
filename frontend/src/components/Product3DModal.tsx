import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { ProductImage } from "./ProductImage";

export type HotspotProduto = {
  id: string;
  nome: string;
  subtitulo: string;
  descricao: string;
  preco: number;
  imagem: string;
  categoriaId: string;
  categoria: string;
  tone: string;
  xPct: number;
  yPct: number;
};

type Product3DModalProps = {
  produto: HotspotProduto | null;
  onClose: () => void;
  onAddToCart: (produto: HotspotProduto) => void;
};

export default function Product3DModal({
  produto,
  onClose,
  onAddToCart
}: Product3DModalProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [rotacao, setRotacao] = useState({ rx: 0, ry: 0, ativo: false });

  useEffect(() => {
    if (!produto) return;

    function fecharComEscape(evento: KeyboardEvent) {
      if (evento.key === "Escape") onClose();
    }

    window.addEventListener("keydown", fecharComEscape);
    return () => window.removeEventListener("keydown", fecharComEscape);
  }, [onClose, produto]);

  if (!produto) return null;

  function handleMouseMove(evento: MouseEvent<HTMLDivElement>) {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const normX = (evento.clientX - rect.left) / rect.width - 0.5;
    const normY = (evento.clientY - rect.top) / rect.height - 0.5;

    setRotacao({
      rx: -normY * 26,
      ry: normX * 26,
      ativo: true
    });
  }

  function handleMouseLeave() {
    setRotacao({ rx: 0, ry: 0, ativo: false });
  }

  const precoFormatado = produto.preco.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

  return createPortal(
    <div
      className="vh-3d-backdrop"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) onClose();
      }}
    >
      <div
        ref={cardRef}
        className="vh-3d-stage"
        role="dialog"
        aria-modal="true"
        aria-labelledby="produto-3d-titulo"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `perspective(1100px) rotateX(${rotacao.rx}deg) rotateY(${rotacao.ry}deg) scale(${rotacao.ativo ? 1.03 : 1})`
        }}
      >
        <button
          type="button"
          className="vh-3d-close"
          onClick={onClose}
          aria-label="Fechar visualização 3D"
        >
          ×
        </button>

        <div className="vh-3d-objeto">
          <div className="vh-3d-aura" />
          <ProductImage nome={produto.nome} imagem={produto.imagem} />
          <span className="vh-3d-dica">Mova o cursor para girar em 3D</span>
        </div>

        <div className="vh-3d-info">
          <span className="vh-3d-tag">{produto.subtitulo} · Disponível para compra</span>
          <h2 id="produto-3d-titulo">{produto.nome}</h2>
          <p>{produto.descricao}</p>

          <div className="vh-3d-footer">
            <strong>{precoFormatado}</strong>
            <div className="vh-3d-acoes">
              <Link
                className="vh-botao-cardapio"
                to={`/cardapio?categoria=${produto.categoriaId}`}
                onClick={onClose}
              >
                Ver todas as opções
              </Link>
              <button
                type="button"
                className="vh-botao-adicionar"
                onClick={() => {
                  onAddToCart(produto);
                  onClose();
                }}
              >
                Adicionar à sacola
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
