import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import gsap from 'gsap';
import Product3DModal from './Product3DModal';
import type { HotspotProduto } from './Product3DModal';
import './VideoOpening.css';

let aberturaVideoConcluida = false;
let aberturaVideoTempo = 0;

type HotspotVideoProduto = HotspotProduto & {
  imagem: string;
  categoria: string;
  rotulo?: string;
  tone: string;
  xPct: number;
  yPct: number;
};

type VideoOpeningProps = {
  onExploreMenu: () => void;
  hotspots: HotspotVideoProduto[];
  onAddHotspotToCart: (item: {
    id: string;
    name: string;
    note: string;
    price: number;
    image: string;
    category: string;
    tone: string;
  }) => void;
  whatsappLink: string;
  mapsLink: string;
  authButton: ReactNode;
  addressLabel?: string;
  phoneLabel?: string;
};

type EmissorVapor = {
  nome: string;
  xPct: number;
  yPct: number;
  largura: number;
  velocidadeY: number;
  raioBase: number;
  crescimento: number;
  opacidade: number;
  taxaSpawn: number;
};

type ParticulaVapor = {
  x: number;
  y: number;
  vy: number;
  vx: number;
  raio: number;
  crescimento: number;
  vida: number;
  vidaMax: number;
  opacidadeMax: number;
  fase1: number;
  freq1: number;
  fase2: number;
  freq2: number;
};

export default function VideoOpening({
  onExploreMenu,
  hotspots,
  onAddHotspotToCart,
  whatsappLink,
  mapsLink,
  authButton,
  addressLabel = 'Av. B. Vieira de Melo, 1234',
  phoneLabel = '(81) 99999-9999',
}: VideoOpeningProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cenaParallaxRef = useRef<HTMLDivElement | null>(null);
  const barraProgressoRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLElement | null>(null);

  const [produtoSelecionado, setProdutoSelecionado] =
    useState<HotspotVideoProduto | null>(null);

  const estadoAnimacao = useRef({
    cenaFinalRevelada: false,
    vaporAtivo: false,
    ventoMouseX: 0,
    particulasVapor: [] as ParticulaVapor[],
    modoCalibracao: false,
    etapaCalibracao: 0,
    emissoresVapor: [
      {
        nome: 'Cafe',
        xPct: 0.825,
        yPct: 0.43,
        largura: 26,
        velocidadeY: 0.72,
        raioBase: 14,
        crescimento: 0.16,
        opacidade: 0.18,
        taxaSpawn: 0.45,
      },
      {
        nome: 'Cuscuz',
        xPct: 0.375,
        yPct: 0.44,
        largura: 36,
        velocidadeY: 0.62,
        raioBase: 16,
        crescimento: 0.17,
        opacidade: 0.17,
        taxaSpawn: 0.42,
      },
    ] as EmissorVapor[],
  });

  const [calibradorAberto, setCalibradorAberto] = useState(false);
  const [statusCalibrador, setStatusCalibrador] = useState<ReactNode>(
    <>
      Modo Ajuste: Clique no centro do <strong>Café</strong>
    </>
  );

  const criarVoluta = (emissor: EmissorVapor, avancoInicial = 0) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const baseX = canvas.width * emissor.xPct;
    const baseY = canvas.height * emissor.yPct;
    const vidaMax = 140 + Math.random() * 80;
    const vidaInicial = Math.floor(vidaMax * avancoInicial);

    const p: ParticulaVapor = {
      x: baseX + (Math.random() - 0.5) * emissor.largura,
      y: baseY + (Math.random() - 0.5) * 6,
      vy: -(emissor.velocidadeY * (0.85 + Math.random() * 0.35)),
      vx: (Math.random() - 0.5) * 0.18,
      raio: emissor.raioBase * (0.8 + Math.random() * 0.4),
      crescimento: emissor.crescimento * (0.85 + Math.random() * 0.3),
      vida: vidaInicial,
      vidaMax,
      opacidadeMax: emissor.opacidade * (0.85 + Math.random() * 0.3),
      fase1: Math.random() * Math.PI * 2,
      freq1: 0.022 + Math.random() * 0.014,
      fase2: Math.random() * Math.PI * 2,
      freq2: 0.045 + Math.random() * 0.02,
    };

    if (vidaInicial > 0) {
      p.y += p.vy * vidaInicial;
      p.raio += p.crescimento * vidaInicial;
    }

    estadoAnimacao.current.particulasVapor.push(p);
  };

  const iniciarVaporContinuo = () => {
    const st = estadoAnimacao.current;
    if (st.vaporAtivo) return;
    st.vaporAtivo = true;

    st.emissoresVapor.forEach((emissor) => {
      for (let i = 0; i < 14; i++) {
        criarVoluta(emissor, Math.random() * 0.75);
      }
    });

    if (canvasRef.current) {
      gsap.to(canvasRef.current, {
        opacity: 1,
        duration: 1.2,
        ease: 'power2.out',
      });
    }
  };

  const travarNoUltimoFrame = () => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;

    const frameFinal = Math.max(0, video.duration - 0.06);
    aberturaVideoTempo = frameFinal;
    video.pause();

    if (video.ended || video.currentTime < frameFinal - 0.12 || video.currentTime >= video.duration) {
      video.currentTime = frameFinal;
    }

    if (barraProgressoRef.current) {
      barraProgressoRef.current.style.width = '100%';
    }
  };

  const revelarCenaFinal = () => {
    const st = estadoAnimacao.current;
    travarNoUltimoFrame();

    if (st.cenaFinalRevelada) return;
    st.cenaFinalRevelada = true;
    aberturaVideoConcluida = true;

    iniciarVaporContinuo();

    gsap.to('.vh-fase-final', {
      autoAlpha: 1,
      y: 0,
      duration: 0.85,
      stagger: 0.1,
      ease: 'power3.out',
    });
  };

  const alternarCalibrador = (forcarEstado?: boolean) => {
    const st = estadoAnimacao.current;
    const novoEstado =
      typeof forcarEstado === 'boolean' ? forcarEstado : !st.modoCalibracao;

    st.modoCalibracao = novoEstado;
    setCalibradorAberto(novoEstado);

    if (novoEstado) {
      st.etapaCalibracao = 0;
      iniciarVaporContinuo();
      setStatusCalibrador(
        <>
          Modo Ajuste: Clique no centro do <strong>Café</strong>
        </>
      );
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const cena = cenaParallaxRef.current;
    if (!canvas || !cena) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const st = estadoAnimacao.current;
    let animationFrameId = 0;

    const redimensionarCanvas = () => {
      canvas.width = cena.offsetWidth || window.innerWidth;
      canvas.height = cena.offsetHeight || window.innerHeight;
    };

    window.addEventListener('resize', redimensionarCanvas);
    redimensionarCanvas();

    const loopVapor = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (st.vaporAtivo) {
        st.emissoresVapor.forEach((emissor) => {
          if (Math.random() < emissor.taxaSpawn) {
            criarVoluta(emissor, 0);
          }
        });
      }

      for (let i = st.particulasVapor.length - 1; i >= 0; i--) {
        const p = st.particulasVapor[i];
        p.vida++;

        if (p.vida >= p.vidaMax) {
          st.particulasVapor.splice(i, 1);
          continue;
        }

        const progresso = p.vida / p.vidaMax;
        const envelope =
          progresso < 0.18
            ? progresso / 0.18
            : Math.pow(1 - (progresso - 0.18) / 0.82, 1.35);
        const alpha = envelope * p.opacidadeMax;

        p.fase1 += p.freq1;
        p.fase2 += p.freq2;
        const ondulacao =
          Math.sin(p.fase1) * 0.42 + Math.cos(p.fase2) * 0.22;

        p.x += p.vx + ondulacao + st.ventoMouseX * progresso * 1.1;
        p.y += p.vy;
        p.raio += p.crescimento;

        const gradiente = ctx.createRadialGradient(
          p.x,
          p.y,
          p.raio * 0.08,
          p.x,
          p.y,
          p.raio
        );
        gradiente.addColorStop(0, `rgba(255, 250, 240, ${alpha})`);
        gradiente.addColorStop(0.45, `rgba(252, 241, 224, ${alpha * 0.55})`);
        gradiente.addColorStop(1, 'rgba(252, 241, 224, 0)');

        ctx.fillStyle = gradiente;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.raio, 0, Math.PI * 2);
        ctx.fill();
      }

      st.ventoMouseX *= 0.94;
      animationFrameId = requestAnimationFrame(loopVapor);
    };
    loopVapor();

    const gsapCtx = gsap.context(() => {
      gsap.from('.vh-cabecalho-topo', {
        y: -20,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
      });

      const moveX = gsap.quickTo(cena, 'x', { duration: 1.1, ease: 'power3.out' });
      const moveY = gsap.quickTo(cena, 'y', { duration: 1.1, ease: 'power3.out' });
      const rotY = gsap.quickTo(cena, 'rotationY', {
        duration: 1.1,
        ease: 'power3.out',
      });
      const rotX = gsap.quickTo(cena, 'rotationX', {
        duration: 1.1,
        ease: 'power3.out',
      });

      let ultimoMouseX = window.innerWidth / 2;

      const handleMouseMove = (e: MouseEvent) => {
        const normX = (e.clientX / window.innerWidth - 0.5) * 2;
        const normY = (e.clientY / window.innerHeight - 0.5) * 2;

        const deltaX = e.clientX - ultimoMouseX;
        ultimoMouseX = e.clientX;
        st.ventoMouseX = Math.max(-2.2, Math.min(2.2, deltaX * 0.05));

        moveX(normX * -18);
        moveY(normY * -12);
        rotY(normX * 2.5);
        rotX(normY * -2);
      };

      const handleMouseLeave = () => {
        moveX(0);
        moveY(0);
        rotY(0);
        rotX(0);
      };

      if (window.matchMedia('(pointer: fine)').matches) {
        window.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseleave', handleMouseLeave);
      }

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.metaKey) {
          alternarCalibrador();
        }
      };

      const handleWindowClick = (e: MouseEvent) => {
        const target = e.target as HTMLElement | null;
        if (!st.modoCalibracao || target?.closest('.vh-painel-calibrador')) return;

        const rect = cena.getBoundingClientRect();
        const xPct = Number(((e.clientX - rect.left) / rect.width).toFixed(3));
        const yPct = Number(((e.clientY - rect.top) / rect.height).toFixed(3));

        if (st.etapaCalibracao === 0) {
          st.emissoresVapor[0].xPct = xPct;
          st.emissoresVapor[0].yPct = yPct;
          st.particulasVapor.length = 0;
          st.etapaCalibracao = 1;
          setStatusCalibrador(
            <>
              Café salvo! Agora clique no topo do <strong>Cuscuz</strong>
            </>
          );
        } else {
          st.emissoresVapor[1].xPct = xPct;
          st.emissoresVapor[1].yPct = yPct;
          st.particulasVapor.length = 0;
          st.etapaCalibracao = 0;
          setStatusCalibrador(
            `Posições atualizadas! Café (${st.emissoresVapor[0].xPct}, ${st.emissoresVapor[0].yPct}) | Cuscuz (${xPct}, ${yPct})`
          );
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('click', handleWindowClick);

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseleave', handleMouseLeave);
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('click', handleWindowClick);
      };
    }, containerRef);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', redimensionarCanvas);
      gsapCtx.revert();
    };
  }, []);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;

    aberturaVideoTempo = video.currentTime;
    const ratio = Math.min(1, video.currentTime / video.duration);
    if (barraProgressoRef.current) {
      barraProgressoRef.current.style.width = `${ratio * 100}%`;
    }

    if (video.currentTime >= video.duration - 0.08) {
      revelarCenaFinal();
    }
  };

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;

    if (aberturaVideoConcluida) {
      revelarCenaFinal();
    } else if (aberturaVideoTempo > 0) {
      video.currentTime = Math.min(aberturaVideoTempo, Math.max(0, video.duration - 0.06));
    }
  };

  useEffect(() => {
    if (!estadoAnimacao.current.cenaFinalRevelada) return;
    gsap.to('.vh-hotspot', {
      autoAlpha: 1,
      y: 0,
      duration: 0.85,
      stagger: 0.1,
      ease: 'power3.out',
    });
  }, [hotspots]);

  return (
    <section
      ref={containerRef}
      className={`video-hero-opening ${calibradorAberto ? 'modo-calibracao' : ''}`}
      id="hero-3d"
      aria-label="Abertura Padaria Pão do Amanhã"
    >
      <div className="vh-video-wrapper" id="cena-parallax" ref={cenaParallaxRef}>
        <video
          ref={videoRef}
          className="vh-video-fundo"
          id="video-padaria"
          autoPlay={!aberturaVideoConcluida}
          muted
          playsInline
          preload="auto"
          onLoadedMetadata={handleLoadedMetadata}
          onTimeUpdate={handleTimeUpdate}
          onEnded={revelarCenaFinal}
          onError={revelarCenaFinal}
        >
          <source src="/assets/video/padaria03.mp4" type="video/mp4" />
          Seu navegador não suporta a tag de vídeo.
        </video>

        <canvas
          ref={canvasRef}
          className="vh-canvas-vapor"
          aria-hidden="true"
          style={{ opacity: 0, pointerEvents: 'none' }}
        />
      </div>

      {/* HOTSPOTS INTERATIVOS SOBRE O VÍDEO (EXIBEM INFORMAÇÕES + 3D AO CLICAR) */}
      {hotspots.map((spot) => (
        <button
          key={spot.id}
          type="button"
          className={`vh-hotspot vh-hotspot-${spot.tone} vh-fase-final`}
          style={{
            left: `${spot.xPct * 100}%`,
            top: `${spot.yPct * 100}%`,
          }}
          onClick={() => setProdutoSelecionado(spot)}
          aria-label={`Ver ${spot.nome} em 3D`}
        >
          <span className="vh-hotspot-dot" />
          <span>{spot.rotulo ?? spot.nome}</span>
        </button>
      ))}

      <div className="vh-overlay-bordas" />

      {calibradorAberto && (
        <div className="vh-painel-calibrador" id="painel-calibrador">
          <span>{statusCalibrador}</span>
          <button
            type="button"
            id="fechar-calibrador"
            onClick={() => alternarCalibrador(false)}
          >
            Concluir (C)
          </button>
        </div>
      )}

      <header className="vh-cabecalho-topo">
        <a href="#hero-3d" className="vh-logo-marca" aria-label="Padaria Pão do Amanhã">
          <svg
            className="vh-logo-svg"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M10 46C10 31.6406 19.8497 20 32 20C44.1503 20 54 31.6406 54 46"
              stroke="#c9a45c"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="32" cy="34" r="7" stroke="#fcefdc" strokeWidth="2" />
            <path
              d="M32 11V15M15 20L18 23M49 20L46 23"
              stroke="#c9a45c"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M6 46H58"
              stroke="#c9a45c"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M16 52H48"
              stroke="#fcefdc"
              strokeOpacity="0.6"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <div className="vh-logo-textos">
            <span className="vh-logo-sub">PADARIA ARTESANAL</span>
            <p className="vh-logo-titulo">
              Pão do <span className="vh-texto-destaque">Amanhã</span>
            </p>
          </div>
        </a>

        <div className="vh-topo-direita">
          <a
            href={mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="vh-info-local"
            aria-label={`Abrir localização: ${addressLabel}`}
          >
            <svg
              className="vh-icone-svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            <div>
              <small>Onde estamos</small>
              <p>{addressLabel}</p>
            </div>
          </a>
          {authButton}
        </div>
      </header>

      <div className="vh-rodape-hero">
        <div className="vh-bloco-editorial vh-fase-final">
          <h1 className="vh-titulo-marca">
            PADARIA <span>PÃO DO AMANHÃ</span>
          </h1>

          <p className="vh-slogan-texto">
            O sabor da tradição e o carinho do pão quentinho, entregues na sua
            mesa todos os dias.
          </p>

          <div className="vh-linha-acoes">
            <button
              type="button"
              className="vh-botao-cardapio"
              onClick={onExploreMenu}
            >
              <span>Ver cardápio & comprar</span>
              <svg
                className="vh-icone-sacola"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M6 7h12l1 13H5L6 7z" />
                <path d="M9 7V5a3 3 0 0 1 6 0v2" />
              </svg>
            </button>
          </div>
        </div>

        <div className="vh-informacoes">
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Conversar no WhatsApp: ${phoneLabel}`}
            title="Fale conosco no WhatsApp"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img
              src="/images/whatsapp.png"
              alt="WhatsApp"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                objectFit: 'contain',
              }}
            />
          </a>
          <div>
            <small>Horário</small>
            <strong>Todos os dias, das 06h às 20h</strong>
          </div>
        </div>
      </div>

      <div className="vh-barra-progresso-video">
        <div
          ref={barraProgressoRef}
          className="vh-barra-preenchimento"
          id="progresso-video"
        />
      </div>

      <Product3DModal
        produto={produtoSelecionado}
        onClose={() => setProdutoSelecionado(null)}
        onAddToCart={() => {
          if (!produtoSelecionado) return;
          onAddHotspotToCart({
            id: produtoSelecionado.id,
            name: produtoSelecionado.nome,
            note: produtoSelecionado.descricao,
            price: produtoSelecionado.preco,
            image: produtoSelecionado.imagem,
            category: produtoSelecionado.categoria,
            tone: produtoSelecionado.tone
          });
        }}
      />
    </section>
  );
}