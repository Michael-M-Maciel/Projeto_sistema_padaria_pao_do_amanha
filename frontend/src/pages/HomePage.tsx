import { useState } from "react";
import { Link } from "react-router-dom";

const hotspotsHero = [
  { rotulo: "Pães", categoria: "paes-e-salgados", left: 46, top: 27, width: 28, height: 33 },
  { rotulo: "Pão francês", categoria: "paes-e-salgados", left: 2, top: 41, width: 31, height: 25 },
  { rotulo: "Doces", categoria: "doces-e-bolos", left: 27, top: 51, width: 24, height: 22 },
  { rotulo: "Croissant", categoria: "paes-e-salgados", left: 43, top: 59, width: 22, height: 20 },
  { rotulo: "Pão de queijo", categoria: "paes-e-salgados", left: 62, top: 58, width: 23, height: 22 },
  { rotulo: "Café", categoria: "bebidas-quentes", left: 67, top: 41, width: 16, height: 15 }
];

export function HomePage() {
  const [videoTerminou, setVideoTerminou] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  return (
    <section className="hero">
      <video
        className="hero-video"
        autoPlay
        muted
        playsInline
        poster="/assets/imagens/01.jpeg"
        onEnded={() => setVideoTerminou(true)}
        onError={() => setVideoTerminou(true)}
      >
        <source src="/assets/video/padaria03.mp4" type="video/mp4" />
      </video>
      <div className="hero-overlay" aria-hidden="true"></div>
      {videoTerminou && (
        <div className="hero-hotspot-viewport" aria-label="Categorias em destaque">
          <div className="hero-hotspot-frame">
            {hotspotsHero.map((hotspot) => (
              <Link
                className="hero-hotspot"
                key={hotspot.rotulo}
                to={`/cardapio?categoria=${hotspot.categoria}`}
                style={{
                  left: `${hotspot.left}%`,
                  top: `${hotspot.top}%`,
                  width: `${hotspot.width}%`,
                  height: `${hotspot.height}%`
                }}
                aria-label={`Ver opções de ${hotspot.rotulo.toLowerCase()}`}
              >
                <span className="hero-hotspot-rotulo">{hotspot.rotulo}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="hero-conteudo hero-hotspot-conteudo">
        <p className="rotulo">Fornada quentinha todos os dias</p>
        <h1>PADARIA <span>PÃO DO AMANHÃ</span></h1>
        <p className="slogan">
          O sabor da tradição e o carinho do pão quentinho, entregues na sua mesa todos os dias.
        </p>
        <div className="acoes">
          <Link className="botao principal" to="/cardapio">
            <span aria-hidden="true">🛍</span> VER CARDÁPIO &amp; COMPRAR
          </Link>
        </div>

        <div className="informacoes">
          <div>
            <strong>WhatsApp</strong>
            <span>(81) 99999-9999</span>
          </div>
          <div>
            <strong>Endereço</strong>
            <span>Av. B. Vieira de Melo, 1234</span>
          </div>
          <div>
            <strong>Horário</strong>
            <span>Todos os dias, das 06h às 20h</span>
          </div>
        </div>
      </div>

      <section className="historia">
        <p className="rotulo">Nossa história</p>
        <h2>Uma tradição que atravessa gerações</h2>
        <p>
          Nossa jornada começou com o sonho e as mãos calejadas do vô Francisco.
          Hoje, três gerações depois, continuamos fazendo pão com carinho e receita de família.
        </p>
      </section>
    </section>
  );
}
