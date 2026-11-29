import React from 'react';

interface Droplet {
  left: string;
  top: string;
  size: number;
  duration: number;
  delay: number;
  travel: number;
}

// Gotas que escorrem lentamente pelo copo gelado (Suco de Laranja)
const GOTAS_LARANJA: Droplet[] = [
  { left: '18%', top: '12%', size: 5, duration: 11, delay: 0, travel: 140 },
  { left: '34%', top: '22%', size: 4, duration: 14, delay: 2.5, travel: 120 },
  { left: '52%', top: '8%', size: 6, duration: 10, delay: 4.2, travel: 165 },
  { left: '68%', top: '18%', size: 4.5, duration: 13, delay: 1.4, travel: 135 },
  { left: '82%', top: '28%', size: 5, duration: 12, delay: 6.0, travel: 110 },
  { left: '44%', top: '35%', size: 3.5, duration: 15, delay: 3.1, travel: 95 },
];

// Gotas que escorrem lentamente pelo copo gelado (Vitamina de Morango)
const GOTAS_MORANGO: Droplet[] = [
  { left: '20%', top: '14%', size: 5.5, duration: 10.5, delay: 1.2, travel: 155 },
  { left: '38%', top: '25%', size: 4, duration: 13.5, delay: 3.8, travel: 120 },
  { left: '55%', top: '10%', size: 5, duration: 11.5, delay: 0.5, travel: 150 },
  { left: '72%', top: '20%', size: 6, duration: 9.8, delay: 5.1, travel: 145 },
  { left: '84%', top: '30%', size: 4, duration: 14, delay: 2.2, travel: 105 },
  { left: '29%', top: '40%', size: 3.5, duration: 12.5, delay: 6.7, travel: 90 },
];

export const BeverageEffects: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none', // Garante que o mouse passe direto para os hotspots 3D
        zIndex: 8,
        overflow: 'hidden',
      }}
    >
      <style>{`
        @keyframes cafeVaporSubindo {
          0% {
            transform: translateY(18px) translateX(0px) scaleX(0.85) scaleY(0.75);
            opacity: 0;
          }
          22% {
            opacity: 0.42;
          }
          55% {
            transform: translateY(-45px) translateX(8px) scaleX(1.12) scaleY(1.05);
            opacity: 0.28;
          }
          100% {
            transform: translateY(-115px) translateX(-6px) scaleX(1.35) scaleY(1.25);
            opacity: 0;
          }
        }

        @keyframes gotaEscorrendo {
          0% {
            transform: translateY(0px) scale(0.75);
            opacity: 0;
          }
          15% {
            transform: translateY(4px) scale(1);
            opacity: 0.85;
          }
          80% {
            opacity: 0.75;
          }
          100% {
            transform: translateY(var(--travel, 130px)) scale(0.9);
            opacity: 0;
          }
        }

        .vapor-pluma {
          animation: cafeVaporSubindo var(--dur, 5.5s) ease-in-out infinite;
          animation-delay: var(--del, 0s);
          mix-blend-mode: screen;
          will-change: transform, opacity;
        }

        .gota-fria {
          position: absolute;
          border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
          background: radial-gradient(
            circle at 32% 28%,
            rgba(255, 255, 255, 0.95) 0%,
            rgba(255, 255, 255, 0.45) 45%,
            rgba(255, 255, 255, 0.12) 75%,
            rgba(0, 0, 0, 0.18) 100%
          );
          box-shadow: 0 2px 3px rgba(0, 0, 0, 0.25);
          animation: gotaEscorrendo var(--dur, 12s) cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
          animation-delay: var(--del, 0s);
          will-change: transform, opacity;
        }
      `}</style>

      {/* 1. VAPOR DO CAPPUCCINO (Esquerda) */}
      <div
        style={{
          position: 'absolute',
          left: '25.5%',
          top: '31%',
          width: '150px',
          height: '210px',
          transform: 'translateX(-50%)',
        }}
      >
        <svg viewBox="0 0 140 200" width="100%" height="100%" style={{ overflow: 'visible' }}>
          <defs>
            <filter id="blur-vapor-cafe" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="7" />
            </filter>
          </defs>

          <g filter="url(#blur-vapor-cafe)">
            <path
              className="vapor-pluma"
              style={{ ['--dur' as string]: '5.2s', ['--del' as string]: '0s' }}
              d="M55,180 C38,145 75,115 52,80 C35,52 68,25 55,5"
              fill="none"
              stroke="rgba(255, 248, 238, 0.75)"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              className="vapor-pluma"
              style={{ ['--dur' as string]: '6.4s', ['--del' as string]: '1.8s' }}
              d="M78,185 C95,150 58,120 82,82 C98,55 66,30 78,8"
              fill="none"
              stroke="rgba(255, 244, 228, 0.65)"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <path
              className="vapor-pluma"
              style={{ ['--dur' as string]: '5.8s', ['--del' as string]: '3.3s' }}
              d="M66,178 C52,140 84,110 64,72 C50,45 78,22 65,2"
              fill="none"
              stroke="rgba(255, 250, 242, 0.6)"
              strokeWidth="10"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>

      {/* 2. CONDENSAÇÃO E GOTAS ESCORRENDO — SUCO DE LARANJA (Centro) */}
      <div
        style={{
          position: 'absolute',
          left: '44%',
          top: '36%',
          width: '16%',
          height: '45%',
          borderRadius: '6px 6px 14px 14px',
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(255, 255, 255, 0.11) 0%, rgba(255, 255, 255, 0.03) 65%, transparent 100%)',
        }}
      >
        {GOTAS_LARANJA.map((gota, idx) => (
          <span
            key={`laranja-${idx}`}
            className="gota-fria"
            style={{
              left: gota.left,
              top: gota.top,
              width: `${gota.size}px`,
              height: `${gota.size * 1.35}px`,
              ['--dur' as string]: `${gota.duration}s`,
              ['--del' as string]: `${gota.delay}s`,
              ['--travel' as string]: `${gota.travel}px`,
            }}
          />
        ))}
      </div>

      {/* 3. CONDENSAÇÃO E GOTAS ESCORRENDO — VITAMINA DE MORANGO (Direita) */}
      <div
        style={{
          position: 'absolute',
          left: '69.2%',
          top: '36%',
          width: '16%',
          height: '45%',
          borderRadius: '6px 6px 14px 14px',
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.03) 65%, transparent 100%)',
        }}
      >
        {GOTAS_MORANGO.map((gota, idx) => (
          <span
            key={`morango-${idx}`}
            className="gota-fria"
            style={{
              left: gota.left,
              top: gota.top,
              width: `${gota.size}px`,
              height: `${gota.size * 1.35}px`,
              ['--dur' as string]: `${gota.duration}s`,
              ['--del' as string]: `${gota.delay}s`,
              ['--travel' as string]: `${gota.travel}px`,
            }}
          />
        ))}
      </div>
    </div>
  );
};