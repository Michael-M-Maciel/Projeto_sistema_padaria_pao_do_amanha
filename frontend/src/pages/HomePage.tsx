import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api";
import Product3DModal, { type HotspotProduto } from "../components/Product3DModal";
import { useCart } from "../contexts/CartContext";
import type { Produto } from "../types";

const hotspotsHero = [
  { rotulo: "Pães", produtoTermos: ["pao frances", "pao de queijo", "croissant"], categoria: "paes-e-salgados", left: 46, top: 27, width: 28, height: 33 },
  { rotulo: "Doces", produtoTermos: ["sonho de creme"], categoria: "doces-e-bolos", left: 60, top: 53, width: 21, height: 9 },
  { rotulo: "Croissant", produtoTermos: ["croissant"], categoria: "paes-e-salgados", left: 43, top: 59, width: 19, height: 20 },
  { rotulo: "Pão de queijo", produtoTermos: ["pao de queijo"], categoria: "paes-e-salgados", left: 62, top: 61, width: 23, height: 19 },
  { rotulo: "Café", produtoTermos: ["cafe expresso", "capuccino"], categoria: "bebidas-quentes", left: 67, top: 41, width: 16, height: 11 }
];

const visuaisDosProdutos = [
  {
    termo: "pao frances",
    imagem: "/assets/imagens/pao-frances.webp"
  },
  {
    termo: "pao de queijo",
    imagem: "/assets/imagens/paodequeijo.webp"
  },
  {
    termo: "croissant",
    imagem: "/assets/imagens/croissant.webp"
  },
  {
    termo: "sonho de creme"
  },
  {
    termo: "cafe expresso"
  },
  {
    termo: "capuccino"
  }
];

const idsCategoriasEquivalentes: Record<string, string> = {
  paes: "paes-e-salgados",
  "paes e salgados": "paes-e-salgados",
  salgados: "paes-e-salgados",
  doces: "doces-e-bolos",
  "doces e bolos": "doces-e-bolos",
  bebidas: "bebidas-quentes",
  "bebidas quentes": "bebidas-quentes",
  sucos: "sucos-e-vitaminas",
  "sucos e vitaminas": "sucos-e-vitaminas"
};

function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function criarIdCategoria(categoria: string) {
  const normalizada = normalizar(categoria);
  return idsCategoriasEquivalentes[normalizada] || normalizada
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function criarHotspots(produtos: Produto[]): HotspotProduto[] {
  return produtos.flatMap((produto) => {
    if (!produto.disponivelEstoque) return [];

    const visual = visuaisDosProdutos.find(({ termo }) =>
      normalizar(produto.nome).includes(termo)
    );
    if (!visual) return [];

    return [{
      id: String(produto.idProduto),
      nome: produto.nome,
      subtitulo: produto.categoria,
      descricao: produto.descricao || "Confira este produto no cardápio.",
      preco: Number(produto.preco),
      imagem: visual.imagem,
      categoriaId: criarIdCategoria(produto.categoria)
    }];
  });
}

export function HomePage() {
  const [videoTerminou, setVideoTerminou] = useState(false);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [erroCatalogo, setErroCatalogo] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [produtoSelecionado, setProdutoSelecionado] = useState<HotspotProduto | null>(null);
  const { adicionar } = useCart();
  const mensagemTimeout = useRef<number | null>(null);

  useEffect(() => {
    let cancelado = false;

    apiRequest<Produto[]>("/catalogo")
      .then((dados) => {
        if (!cancelado) setProdutos(dados);
      })
      .catch(() => {
        if (!cancelado) setErroCatalogo(true);
      });

    return () => {
      cancelado = true;
    };
  }, []);

  useEffect(() => () => {
    if (mensagemTimeout.current !== null) {
      window.clearTimeout(mensagemTimeout.current);
    }
  }, []);

  const hotspotsProdutos = useMemo(() => criarHotspots(produtos), [produtos]);

  function exibirMensagem(texto: string) {
    if (mensagemTimeout.current !== null) {
      window.clearTimeout(mensagemTimeout.current);
    }
    setMensagem(texto);
    mensagemTimeout.current = window.setTimeout(() => {
      setMensagem("");
      mensagemTimeout.current = null;
    }, 2500);
  }

  function adicionarProduto(hotspot: HotspotProduto) {
    const produto = produtos.find((atual) => String(atual.idProduto) === hotspot.id);
    if (!produto || !produto.disponivelEstoque) {
      exibirMensagem("Este produto não está disponível no momento.");
      return;
    }

    adicionar(produto);
    exibirMensagem(`${produto.nome} adicionado à sacola.`);
  }

  const linkMaps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    "Av. B. Vieira de Melo, 1234"
  )}`;

  return (
    <section className="hero">
      <video
        className="hero-video"
        autoPlay
        muted
        playsInline
        poster="/assets/imagens/01.jpeg"
        onEnded={() => setVideoTerminou(true)}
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
              />
            ))}
            {hotspotsHero.map((hotspot) => {
              const produto = hotspot.produtoTermos
                .map((termo) =>
                  hotspotsProdutos.find((item) => normalizar(item.nome).includes(termo))
                )
                .find((item) => item !== undefined);

              return (
                <div
                  className={`hero-hotspot-label-frame${hotspot.rotulo === "Croissant" ? " hero-hotspot-label-frame--croissant" : ""}`}
                  key={hotspot.rotulo}
                  style={{
                    left: `${hotspot.left}%`,
                    top: `${hotspot.top}%`,
                    width: `${hotspot.width}%`,
                    height: `${hotspot.height}%`
                  }}
                >
                  {produto ? (
                    <button
                      className="hero-hotspot-rotulo hero-hotspot-rotulo-3d"
                      type="button"
                      aria-label={`Visualizar ${produto.nome} em 3D`}
                      onClick={() => setProdutoSelecionado(produto)}
                    >
                      {hotspot.rotulo}
                    </button>
                  ) : (
                    <span className="hero-hotspot-rotulo">{hotspot.rotulo}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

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
            <a href="https://wa.me/5581999999999" target="_blank" rel="noopener noreferrer">
              <strong>WhatsApp</strong>
              <span>(81) 99999-9999</span>
            </a>
          </div>
          <div>
            <a href={linkMaps} target="_blank" rel="noopener noreferrer">
              <strong>Endereço</strong>
              <span>Av. B. Vieira de Melo, 1234</span>
            </a>
          </div>
          <div>
            <strong>Horário</strong>
            <span>Todos os dias, das 06h às 20h</span>
          </div>
        </div>
      </div>

      {erroCatalogo && (
        <p className="vh-home-api-warning" role="status">
          Não foi possível carregar os produtos interativos. O cardápio continua disponível.
        </p>
      )}
      <p className="vh-home-feedback" aria-live="polite">{mensagem}</p>

      <section className="historia">
        <p className="rotulo">Nossa história</p>
        <h2>Uma tradição que atravessa gerações</h2>
        <p>
          Nossa jornada começou com o sonho e as mãos calejadas do vô Francisco.
          Hoje, três gerações depois, continuamos fazendo pão com carinho e receita de família.
        </p>
      </section>

      <Product3DModal
        produto={produtoSelecionado}
        onClose={() => setProdutoSelecionado(null)}
        onAddToCart={adicionarProduto}
      />
    </section>
  );
}
