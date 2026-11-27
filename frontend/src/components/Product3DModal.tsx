import { useRef, useState } from 'react';
import type { MouseEvent } from 'react';

export type HotspotProduto = {
  id: string;
  nome: string;
  subtitulo: string;
  descricao: string;
  preco: number;
  imagem: string;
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
  onAddToCart,
}: Product3DModalProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [rotacao, setRotacao] = useState({ rx: 0, ry: 0, ativo: false });

  if (!produto) return null;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;

    setRotacao({
      rx: -normY * 26,
      ry: normX * 26,
      ativo: true,
    });
  };

  const handleMouseLeave = () => {
    setRotacao({ rx: 0, ry: 0, ativo: false });
  };

  const formatPrice = (price: number) =>
    price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div
      className="vh-3d-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={cardRef}
        className="vh-3d-stage"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `perspective(1100px) rotateX(${rotacao.rx}deg) rotateY(${rotacao.ry}deg) scale(${rotacao.ativo ? 1.03 : 1})`,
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
          <img src={produto.imagem} alt={produto.nome} />
          <span className="vh-3d-dica">Mova o cursor para girar em 3D</span>
        </div>

        <div className="vh-3d-info">
          <span className="vh-3d-tag">{produto.subtitulo}</span>
          <h2>{produto.nome}</h2>
          <p>{produto.descricao}</p>

          <div className="vh-3d-footer">
            <strong>{formatPrice(produto.preco)}</strong>
            <button
              type="button"
              className="vh-botao-cardapio"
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
  );
}