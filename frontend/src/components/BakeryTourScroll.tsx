import React, { useEffect, useMemo, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCart } from '../contexts/CartContext';
import type { Produto } from '../types';
import { ProductHotspot3D, HotspotItem } from './ProductHotspot3D';
import { BeverageEffects } from './BeverageEffects';

gsap.registerPlugin(ScrollTrigger);

interface SectorConfig {
  id: string;
  tag: string;
  titulo: string;
  subtitulo: string;
  imagem: string;
  itens: HotspotItem[];
}

const SETORES_BASE: SectorConfig[] = [
  {
    id: 'paes-tradicionais',
    tag: 'SETOR 01',
    titulo: 'Pães Tradicionais',
    subtitulo: 'Passe o mouse sobre os pães artesanais para ver detalhes e pedir',
    imagem: '/images/setor-paes.png',
    itens: [
      {
        x: 19,
        y: 55,
        produto: {
          idProduto: 1,
          nome: 'Pão Francês',
          descricao: 'Fornada quentinha com casca dourada e miolo macio.',
          preco: 1.20,
          categoria: 'PAES',
          disponivelEstoque: true,
        },
      },
      {
        x: 51,
        y: 58,
        produto: {
          idProduto: 2,
          nome: 'Pão Italiano',
          descricao: 'Fermentação natural lenta com crosta rústica polvilhada.',
          preco: 16.00,
          categoria: 'PAES',
          disponivelEstoque: true,
        },
      },
      {
        x: 82,
        y: 58,
        produto: {
          idProduto: 3,
          nome: 'Baguete Artesanal',
          descricao: 'Crocante por fora, leve e aerada por dentro.',
          preco: 7.50,
          categoria: 'PAES',
          disponivelEstoque: true,
        },
      },
    ],
  },
  {
    id: 'doces-bolos-salgados',
    tag: 'SETOR 02',
    titulo: 'Pães Doces, Bolos & Salgados',
    subtitulo: 'Confeitaria artesanal e salgados dourados na hora',
    imagem: '/images/setor-doces.png',
    itens: [
      {
        x: 20,
        y: 58,
        produto: {
          idProduto: 4,
          nome: 'Bolo de Chocolate',
          descricao: 'Massa úmida com ganache brilhante e raspas de cacau.',
          preco: 32.00,
          categoria: 'DOCES',
          disponivelEstoque: true,
        },
      },
      {
        x: 52,
        y: 62,
        produto: {
          idProduto: 5,
          nome: 'Sonho de Creme',
          descricao: 'Massa fofinha polvilhada com açúcar e creme de baunilha.',
          preco: 6.50,
          categoria: 'DOCES',
          disponivelEstoque: true,
        },
      },
      {
        x: 83,
        y: 60,
        produto: {
          idProduto: 6,
          nome: 'Coxinha de Frango',
          descricao: 'Massa temperada crocante com recheio cremoso.',
          preco: 7.00,
          categoria: 'SALGADOS',
          disponivelEstoque: true,
        },
      },
    ],
  },
  {
    id: 'bebidas-sucos-vitaminas',
    tag: 'SETOR 03',
    titulo: 'Bebidas Quentes, Sucos & Vitaminas',
    subtitulo: 'Para acompanhar seu pedido com frescor ou aroma de café',
    imagem: '/images/setor-bebidas.png',
    itens: [
      {
        x: 25,
        y: 66,
        produto: {
          idProduto: 7,
          nome: 'Cappuccino',
          descricao: 'Café expresso encorpado, leite vaporizado e toque de cacau.',
          preco: 8.50,
          categoria: 'BEBIDAS',
          disponivelEstoque: true,
        },
      },
      {
        x: 52,
        y: 56,
        produto: {
          idProduto: 8,
          nome: 'Suco de Laranja',
          descricao: 'Espremido na hora, gelado e 100% natural.',
          preco: 9.00,
          categoria: 'BEBIDAS',
          disponivelEstoque: true,
        },
      },
      {
        x: 78,
        y: 56,
        produto: {
          idProduto: 9,
          nome: 'Vitamina de Morango',
          descricao: 'Batida na hora com morangos frescos selecionados.',
          preco: 11.50,
          categoria: 'BEBIDAS',
          disponivelEstoque: true,
        },
      },
    ],
  },
];

interface TourProps {
  catalogo?: Produto[];
  onOpenFullMenu: () => void;
}

export const BakeryTourScroll: React.FC<TourProps> = ({ catalogo = [], onOpenFullMenu }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { adicionar } = useCart();

  const setoresSincronizados = useMemo(() => {
    if (!catalogo.length) return SETORES_BASE;

    return SETORES_BASE.map((setor) => ({
      ...setor,
      itens: setor.itens.map((item) => {
        const encontrado = catalogo.find((p) =>
          p.nome.toLowerCase().includes(item.produto.nome.toLowerCase())
        );
        return encontrado ? { ...item, produto: encontrado } : item;
      }),
    }));
  }, [catalogo]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>('.tour-sector-panel');

      panels.forEach((panel) => {
        const bg = panel.querySelector('.sector-bg');
        const header = panel.querySelector('.sector-header');
        const hotspots = panel.querySelectorAll('.hotspot-item');

        gsap.fromTo(
          bg,
          { scale: 1.22, filter: 'brightness(0.55)' },
          {
            scale: 1,
            filter: 'brightness(0.92)',
            ease: 'none',
            scrollTrigger: {
              trigger: panel,
              start: 'top bottom',
              end: 'top top',
              scrub: true,
            },
          }
        );

        gsap.fromTo(
          header,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            scrollTrigger: {
              trigger: panel,
              start: 'top 55%',
              toggleActions: 'play none none reverse',
            },
          }
        );

        gsap.fromTo(
          hotspots,
          { scale: 0, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.45,
            stagger: 0.15,
            ease: 'back.out(1.7)',
            scrollTrigger: {
              trigger: panel,
              start: 'top 35%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} style={{ backgroundColor: '#0F0A07', color: '#FDF8F2' }}>
      {setoresSincronizados.map((setor) => (
        <section
          key={setor.id}
          className="tour-sector-panel"
          style={{
            position: 'relative',
            width: '100%',
            height: '100vh',
            overflow: 'hidden',
            borderTop: '1px solid rgba(212, 154, 58, 0.25)',
          }}
        >
          <div
            className="sector-bg"
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url("${setor.imagem}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />

          {/* Efeito de vapor quente no café e gotas escorrendo nos copos gelados */}
          {setor.id === 'bebidas-sucos-vitaminas' && <BeverageEffects />}

          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(15,10,7,0.75) 0%, rgba(15,10,7,0.15) 45%, rgba(15,10,7,0.8) 100%)',
              pointerEvents: 'none',
            }}
          />

          <div
            className="sector-header"
            style={{
              position: 'absolute',
              top: '96px',
              left: '48px',
              zIndex: 15,
              maxWidth: '680px',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                fontSize: '14px',
                letterSpacing: '2px',
                fontWeight: 700,
                color: '#F3C677',
                backgroundColor: 'rgba(20, 14, 10, 0.80)',
                padding: '6px 12px',
                borderRadius: '6px',
                border: '1px solid rgba(243, 198, 119, 0.4)',
              }}
            >
              {setor.tag}
            </span>
            <h2 style={{ margin: '12px 0 6px', fontSize: '42px', fontFamily: 'serif', color: '#FFF8EE', lineHeight: 1.15 }}>
              {setor.titulo}
            </h2>
            <p style={{ margin: 0, fontSize: '18px', color: '#EDE6DD', lineHeight: 1.45 }}>{setor.subtitulo}</p>
          </div>

          {setor.itens.map((item) => (
            <ProductHotspot3D
              key={item.produto.idProduto}
              item={item}
              onAddToCart={adicionar}
            />
          ))}
        </section>
      ))}

      <div
        style={{
          padding: '72px 24px',
          textAlign: 'center',
          background: 'linear-gradient(180deg, #0F0A07 0%, #1B120C 100%)',
          borderTop: '1px solid rgba(212, 154, 58, 0.25)',
        }}
      >
        <h3 style={{ fontFamily: 'serif', fontSize: '34px', color: '#F3C677', marginBottom: '14px' }}>
          Quer explorar todos os itens da Padaria Pão do Amanhã?
        </h3>
        <p style={{ color: '#E5DDD3', marginBottom: '28px', fontSize: '18px' }}>
          Acesse nosso cardápio completo para montar seu pedido personalizado.
        </p>
        <button
          type="button"
          onClick={onOpenFullMenu}
          style={{
            backgroundColor: '#D49A3A',
            color: '#140E0A',
            border: 'none',
            borderRadius: '8px',
            padding: '16px 32px',
            fontWeight: 700,
            fontSize: '16px',
            letterSpacing: '1px',
            textTransform: 'uppercase',
            cursor: 'pointer',
          }}
        >
          Ver Cardápio Completo
        </button>
      </div>
    </div>
  );
};