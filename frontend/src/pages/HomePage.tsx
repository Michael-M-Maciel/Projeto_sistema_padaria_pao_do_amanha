import { Link } from "react-router-dom";

export function HomePage() {
  return (
    <section className="hero">
      <video
        className="hero-video"
        autoPlay
        muted
        playsInline
        poster="/assets/imagens/01.jpeg"
      >
        <source src="/assets/video/padaria03.mp4" type="video/mp4" />
      </video>
      <div className="hero-overlay" aria-hidden="true"></div>

      <div className="hero-conteudo">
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
