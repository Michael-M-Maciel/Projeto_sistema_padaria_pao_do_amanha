import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import gsap from 'gsap';
import Product3DModal from './Product3DModal';
import type { HotspotProduto } from './Product3DModal';

type VideoOpeningProps = {
  onExploreMenu: () => void;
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

const HOTSPOTS_PRODUTOS: HotspotProduto[] = [
  {
    id: 'cafe-expresso',
    nome: 'Café Espresso',
    subtitulo: 'Bebidas Quentes · Aroma da Manhã',
    descricao:
      'Pequeno, intenso e tirado na hora para acompanhar o pão quentinho da primeira fornada.',
    preco: 5.0,
    imagem: '/assets/cafe-expresso.webp',
    categoria: 'bebidas',
    tone: 'dark',
    xPct: 0.825,
    yPct: 0.48,
  },
  {
    id: 'pao-doce',
    nome: 'Pão Doce Tradicional',
    subtitulo: 'Doces e Bolos · Receita da Casa',
    descricao: 'Uma receita tradicional, macia e saborosa.',
    preco: 5.0,
    imagem: '/assets/pao-doce.webp',
    categoria: 'doces',
    tone: 'sand',
    xPct: 0.375,
    yPct: 0.52,
  },
  {
    id: 'cuscuz',
    nome: 'Cuscuz Recheado',
    subtitulo: 'Pães e Salgados · Receita da Casa',
    descricao: 'Cuscuz recheado, preparado com muito sabor.',
    preco: 8.0,
    imagem: '/assets/cuscuz.webp',
    categoria: 'paes',
    tone: 'dark',
    xPct: 0.19,
    yPct: 0.64,
  },
  {
    id: 'pao-queijo',
    nome: 'Pão de Queijo',
    subtitulo: 'Pães e Salgados · Quentinho e macio',
    descricao: 'Quentinho, macio por dentro e cheio de queijo.',
    preco: 3.5,
    imagem: '/assets/pao-queijo.webp',
    categoria: 'paes',
    tone: 'rose',
    xPct: 0.72,
    yPct: 0.68,
  },
  {
    id: 'croissant',
    nome: 'Croissant Folhado',
    subtitulo: 'Pães e Salgados · Massa folhada',
    descricao: 'Massa folhada com sabor especial e textura crocante.',
    preco: 7.0,
    imagem: '/assets/croissant.webp',
    categoria: 'paes',
    tone: 'amber',
    xPct: 0.88,
    yPct: 0.68,
  },
  {
    id: 'pao-frances',
    nome: 'Pão Francês Quentinho',
    subtitulo: 'Pães e Salgados · Tradicional',
    descricao: 'Apetitoso, quentinho e preparado com carinho.',
    preco: 0.6,
    imagem: '/assets/pao-frances.webp',
    categoria: 'paes',
    tone: 'sand',
    xPct: 0.19,
    yPct: 0.44,
  },
];

export default function VideoOpening({
  onExploreMenu,
  onAddHotspotToCart,
  whatsappLink,
  mapsLink,
  authButton,
  // addressLabel = 'Av. B. Vieira de Melo, 1234',
  phoneLabel = '(81) 99999-9999',
}: VideoOpeningProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cenaParallaxRef = useRef<HTMLDivElement | null>(null);
  const barraProgressoRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLElement | null>(null);

  const [produtoSelecionado, setProdutoSelecionado] =
    useState<HotspotProduto | null>(null);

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

  const revelarCenaFinal = () => {
    const st = estadoAnimacao.current;
    if (st.cenaFinalRevelada) return;
    st.cenaFinalRevelada = true;

    if (videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }

    iniciarVaporContinuo();

    gsap.to('.vh-fase-final', {
      autoAlpha: 1,
      y: 0,
      duration: 0.85,
      stagger: 0.1,
      ease: 'power3.out',
    });
  };

  const handleReverEntrada = () => {
    const st = estadoAnimacao.current;
    st.cenaFinalRevelada = false;
    st.vaporAtivo = false;
    setProdutoSelecionado(null);

    if (canvasRef.current) {
      gsap.to(canvasRef.current, {
        opacity: 0,
        duration: 0.3,
      });
    }

    gsap.to('.vh-fase-final', {
      autoAlpha: 0,
      y: 16,
      duration: 0.35,
      ease: 'power2.in',
      onComplete: () => {
        st.particulasVapor.length = 0;
        if (videoRef.current) {
          videoRef.current.currentTime = 0;
          videoRef.current.play();
        }
      },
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
    const st = estadoAnimacao.current;
    if (!video || !video.duration) return;

    const ratio = video.currentTime / video.duration;
    if (barraProgressoRef.current) {
      barraProgressoRef.current.style.width = `${ratio * 100}%`;
    }

    if (!st.vaporAtivo && ratio >= 0.78) {
      iniciarVaporContinuo();
    }

    if (!st.cenaFinalRevelada && video.currentTime >= video.duration - 0.35) {
      revelarCenaFinal();
    }
  };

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
          autoPlay
          muted
          playsInline
          onTimeUpdate={handleTimeUpdate}
          onEnded={revelarCenaFinal}
          onError={revelarCenaFinal}
        >
          <source src="./src/padaria03.mp4" type="video/mp4" />
          Seu navegador não suporta a tag de vídeo.
        </video>

        <canvas ref={canvasRef} className="vh-canvas-vapor" aria-hidden="true" />
      </div>

      {/* HOTSPOTS INTERATIVOS SOBRE O VÍDEO (EXIBEM INFORMAÇÕES + 3D AO CLICAR) */}
      {HOTSPOTS_PRODUTOS.map((spot) => (
        <button
          key={spot.id}
          type="button"
          className="vh-hotspot vh-fase-final"
          style={{
            left: `${spot.xPct * 100}%`,
            top: `${spot.yPct * 100}%`,
          }}
          onClick={() => setProdutoSelecionado(spot)}
          aria-label={`Ver ${spot.nome} em 3D`}
        >
          <span className="vh-hotspot-dot" />
          <span>{spot.nome}</span>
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
        <a href="#top" className="vh-logo-marca" aria-label="Padaria Pão do Amanhã">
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
          <button
            type="button"
            className="vh-btn-rever vh-fase-final"
            id="btn-rever"
            title="Assistir entrada novamente"
            onClick={handleReverEntrada}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="vh-icone-mini"
            >
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            {/* <span>Rever entrada</span> */}
          </button>

          <a
            href={mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="vh-info-local"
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
              {/* <small>Onde estamos</small> */}
              {/* <p>{addressLabel}</p> */}
            </div>
          </a>
          {authButton}
        </div>
      </header>

      <div className="vh-rodape-hero">
        <div className="vh-bloco-editorial vh-fase-final">
          {/* <div className="vh-badge-fornada">
            <span className="vh-ponto-pulso" />
            <span>Fornada quentinha agora</span>
          </div> */}

          <h1 className="vh-slogan">
            O sabor da tradição e o carinho do pão quentinho, entregues na sua
            mesa todos os dias.
          </h1>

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

        {/* <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="vh-whatsapp-flutuante"
          aria-label="Entrar em contato pelo WhatsApp"
        >
          <div className="vh-wpp-icone-box">
            <svg viewBox="0 0 24 24" fill="currentColor" className="vh-wpp-svg">
              <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 15 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67ZM8.53 7.33C8.37 7.33 8.1 7.39 7.87 7.64C7.65 7.89 7 8.5 7 9.71C7 10.93 7.89 12.1 8 12.27C8.14 12.44 9.76 14.94 12.25 16C12.84 16.27 13.3 16.42 13.66 16.53C14.25 16.72 14.79 16.69 15.22 16.63C15.7 16.56 16.68 16.03 16.89 15.45C17.1 14.87 17.1 14.38 17.04 14.27C16.97 14.17 16.81 14.11 16.56 14C16.31 13.86 15.09 13.26 14.87 13.18C14.64 13.1 14.5 13.06 14.31 13.3C14.15 13.55 13.67 14.11 13.53 14.27C13.38 14.44 13.24 14.46 13 14.34C12.74 14.21 11.94 13.95 11 13.11C10.26 12.45 9.77 11.64 9.62 11.39C9.5 11.15 9.61 11 9.73 10.89C9.84 10.78 10 10.6 10.1 10.45C10.23 10.31 10.27 10.2 10.35 10.04C10.43 9.87 10.39 9.73 10.33 9.61C10.27 9.5 9.77 8.26 9.56 7.77C9.36 7.29 9.16 7.35 9 7.34C8.86 7.34 8.7 7.33 8.53 7.33Z" />
            </svg>
          </div>
          <div className="vh-wpp-texto">
            <span className="vh-wpp-label">Contato</span>
            <small>{phoneLabel}</small>
          </div>
        </a> */}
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
        onAddToCart={(spot) =>
          onAddHotspotToCart({
            id: spot.id,
            name: spot.nome,
            note: spot.descricao,
            price: spot.preco,
            image: spot.imagem,
            category: spot.categoria,
            tone: spot.tone,
          })
        }
      />
    </section>
  );
}