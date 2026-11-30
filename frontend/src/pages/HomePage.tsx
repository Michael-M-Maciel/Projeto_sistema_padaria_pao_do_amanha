import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import type { Produto } from "../types";
import VideoOpening from "../components/VideoOpening";
import type { HotspotProduto } from "../components/Product3DModal";
import { BakeryTourScroll } from "../components/BakeryTourScroll";

const visuaisDosProdutos = [
  {
    termo: "pao frances",
    rotulo: "Pães",
    categoriaId: "paes-e-salgados",
    imagem: "/assets/imagens/pao-frances.webp",
    tone: "sand",
    xPct: 0.61,
    yPct: 0.35
  },
  {
    termo: "pao de queijo",
    rotulo: "Pão de queijo",
    categoriaId: "paes-e-salgados",
    imagem: "/assets/imagens/paodequeijo.webp",
    tone: "rose",
    xPct: 0.72,
    yPct: 0.76
  },
  {
    termo: "croissant",
    rotulo: "Croissant",
    categoriaId: "paes-e-salgados",
    imagem: "/assets/imagens/croissant.webp",
    tone: "amber",
    xPct: 0.53,
    yPct: 0.66
  },
  {
    termo: "cafe expresso",
    rotulo: "Café",
    categoriaId: "bebidas-quentes",
    imagem: "",
    tone: "coffee",
    xPct: 0.76,
    yPct: 0.46
  },
  {
    termo: "sonho de creme",
    rotulo: "Doces",
    categoriaId: "doces-e-bolos",
    imagem: "",
    tone: "cream",
    xPct: 0.72,
    yPct: 0.58
  }
];

function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

type HotspotHome = HotspotProduto & {
  imagem: string;
  categoria: string;
  tone: string;
  xPct: number;
  yPct: number;
  rotulo: string;
};

function criarHotspots(produtos: Produto[]): HotspotHome[] {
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
      categoriaId: visual.categoriaId,
      rotulo: visual.rotulo,
      categoria: produto.categoria,
      tone: visual.tone,
      xPct: visual.xPct,
      yPct: visual.yPct
    }];
  });
}

export function HomePage() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [erroCatalogo, setErroCatalogo] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const { token, perfil, nome, sair } = useAuth();
  const { adicionar, quantidade, numeroAnimacao } = useCart();
  const navigate = useNavigate();
  const mensagemTimeout = useRef<number | null>(null);
  const [sacolaPulando, setSacolaPulando] = useState(false);

  useEffect(() => {
    if (numeroAnimacao === 0) return;
    setSacolaPulando(true);
    const timeout = window.setTimeout(() => setSacolaPulando(false), 500);
    return () => window.clearTimeout(timeout);
  }, [numeroAnimacao]);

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

  const hotspots = useMemo(() => criarHotspots(produtos), [produtos]);

  function adicionarProduto(item: { id: string; name: string }) {
    const produto = produtos.find((atual) => String(atual.idProduto) === item.id);
    if (!produto || !produto.disponivelEstoque) {
      setMensagem("Este produto não está disponível no momento.");
      return;
    }

    adicionar(produto);
    setMensagem(`${produto.nome} adicionado à sacola.`);
    if (mensagemTimeout.current !== null) {
      window.clearTimeout(mensagemTimeout.current);
    }
    mensagemTimeout.current = window.setTimeout(() => setMensagem(""), 2500);
  }

  const linkMaps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    "Av. B. Vieira de Melo, 1234"
  )}`;

  return (
    <>
      <VideoOpening
        onExploreMenu={() => navigate("/cardapio")}
        hotspots={hotspots}
        onAddHotspotToCart={adicionarProduto}
        whatsappLink="https://wa.me/5581999999999"
        mapsLink={linkMaps}
        authButton={
          <nav className="vh-home-navigation" aria-label="Navegação principal">
            <Link to="/cardapio">Cardápio</Link>
            <Link
              className={`vh-home-navigation-cart ${sacolaPulando ? "navegacao-sacola-pulando" : ""}`}
              to="/carrinho"
              aria-label={`Abrir sacola com ${quantidade} itens`}
            >
              Sacola <strong>{quantidade}</strong>
            </Link>
            {token ? (
              <>
                <Link to="/perfil" aria-label={`Perfil de ${nome || "cliente"}`}>Perfil</Link>
                {perfil === "GERENTE" && <Link to="/dashboard">Painel</Link>}
                <button type="button" onClick={sair}>Sair</button>
              </>
            ) : (
              <Link to="/login">Entrar</Link>
            )}
          </nav>
        }
      />

      {erroCatalogo && (
        <p className="vh-home-api-warning" role="status">
          Não foi possível carregar os produtos interativos. O cardápio continua disponível.
        </p>
      )}
      <p className="vh-home-feedback" aria-live="polite">{mensagem}</p>

      {/* Faixa de transição convidando o usuário a entrar pelos setores da padaria */}
      <div
        style={{
          backgroundColor: "#0F0A07",
          color: "#F3C677",
          textAlign: "center",
          padding: "20px 16px",
          fontSize: "13px",
          letterSpacing: "2px",
          textTransform: "uppercase",
          borderTop: "1px solid rgba(212, 154, 58, 0.25)"
        }}
      >
        Role para caminhar pelos setores da padaria ↓
      </div>

      {/* Tour Interativo 3D controlado pelo Scroll */}
      <BakeryTourScroll
        catalogo={produtos}
        onOpenFullMenu={() => navigate("/cardapio")}
      />

      <section className="historia">
        <p className="rotulo">Nossa história</p>
        <h2>Uma tradição que atravessa gerações</h2>
        <p>
          Nossa jornada começou com o sonho e as mãos calejadas do vô Francisco.
          Hoje, três gerações depois, continuamos fazendo pão com carinho e receita de família.
        </p>
      </section>
    </>
  );
}