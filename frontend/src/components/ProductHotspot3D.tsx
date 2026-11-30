import React, { useState } from 'react';
import type { Produto } from '../types';

export interface HotspotItem {
  produto: Produto;
  x: number; // posição horizontal (%)
  y: number; // posição vertical (%)
}

interface Props {
  item: HotspotItem;
  onAddToCart: (produto: Produto) => void;
}

export const ProductHotspot3D: React.FC<Props> = ({ item, onAddToCart }) => {
  const { produto, x, y } = item;
  const [isHovered, setIsHovered] = useState(false);
  const [added, setAdded] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const posX = e.clientX - rect.left;
    const posY = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((posY - centerY) / centerY) * -12;
    const rotateY = ((posX - centerX) / centerX) * 12;
    setTilt({ rotateX, rotateY });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  const handleAdd = () => {
    onAddToCart(produto);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const openToLeft = x > 65;

  return (
    <div
      className="hotspot-item"
      style={{
        position: 'absolute',
        top: `${y}%`,
        left: `${x}%`,
        transform: 'translate(-50%, -50%)',
        zIndex: isHovered ? 40 : 20,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        aria-label={`Ver detalhes de ${produto.nome}`}
        style={{
          width: '46px',
          height: '46px',
          borderRadius: '9999px',
          backgroundColor: isHovered ? '#D49A3A' : 'rgba(20, 14, 10, 0.80)',
          border: '2px solid #F3C677',
          color: isHovered ? '#140E0A' : '#F3C677',
          fontWeight: 'bold',
          fontSize: '22px',
          cursor: 'pointer',
          boxShadow: '0 0 20px rgba(212, 154, 58, 0.7)',
          transition: 'all 0.25s ease',
          transform: isHovered ? 'scale(1.2)' : 'scale(1)',
        }}
      >
        +
      </button>

      {isHovered && (
        <div
          onMouseMove={handleMouseMove}
          style={{
            position: 'absolute',
            top: '50%',
            ...(openToLeft ? { right: '58px' } : { left: '58px' }),
            width: '310px',
            padding: '20px',
            borderRadius: '16px',
            background: 'rgba(22, 15, 10, 0.92)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(243, 198, 119, 0.45)',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.65)',
            color: '#FDF8F2',
            transform: `translateY(-50%) perspective(900px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
            transition: 'transform 0.1s ease-out',
          }}
        >
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              width: '16px',
              ...(openToLeft ? { right: '-16px' } : { left: '-16px' }),
            }}
          />
          <h4 style={{ margin: 0, fontSize: '21px', color: '#F3C677', fontWeight: 700, lineHeight: 1.25 }}>
            {produto.nome}
          </h4>
          <p style={{ margin: '8px 0 16px', fontSize: '15px', color: '#E5DDD3', lineHeight: 1.5 }}>
            {produto.descricao}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <span style={{ fontSize: '20px', fontWeight: 700, color: '#FFFFFF' }}>
              R$ {Number(produto.preco).toFixed(2).replace('.', ',')}
            </span>
            <button
              type="button"
              onClick={handleAdd}
              style={{
                backgroundColor: added ? '#2E7D32' : '#D49A3A',
                color: added ? '#FFFFFF' : '#140E0A',
                border: 'none',
                borderRadius: '8px',
                padding: '10px 16px',
                fontSize: '14px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'background-color 0.2s ease',
              }}
            >
              {added ? 'Adicionado ✓' : '+ Carrinho'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};