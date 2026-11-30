import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { apiRequest } from "../api";
import { ProductImage } from "../components/ProductImage";
import { useCart } from "../contexts/CartContext";
import type { Produto } from "../types";

const rotulosCategorias: Record<string, string> = {
  "Pães": "Pães e Salgados",
  "Pães e Salgados": "Pães e Salgados",
  "Salgados": "Pães e Salgados",
  "Doces": "Doces e Bolos",
  "Doces e Bolos": "Doces e Bolos",
  "Bebidas": "Bebidas",
  "Bebidas Quentes": "Bebidas",
  "Sucos": "Bebidas",
  "Sucos e Vitaminas": "Bebidas"
};

const ordemCategorias = [
  "Pães",
  "Pães e Salgados",
  "Salgados",
  "Doces",
  "Doces e Bolos",
  "Bebidas",
  "Bebidas Quentes",
  "Sucos",
  "Sucos e Vitaminas"
];

function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function criarIdCategoria(categoria: string) {
  return categoria
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function obterBadgeProduto(nome: string): string | null {
  const texto = nome.toLowerCase();
  if (texto.includes("croissant")) return "Mais pedido";
  if (texto.includes("sonho") || texto.includes("tartelete")) return "Especial";
  if (texto.includes("australiano")) return "Artesanal";
  if (texto.includes("gelado") || texto.includes("suco")) return "Refrescante";
  return null;
}

export function CatalogPage() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [categoriaAtiva, setCategoriaAtiva] = useState("todas");
  const [produtoAdicionado, setProdutoAdicionado] = useState<number | null>(null);
  const [mensagem, setMensagem] = useState("");
  const [modalCafeAberto, setModalCafeAberto] = useState(false);
  const { adicionar } = useCart();
  const secoesRef = useRef<Record<string, HTMLElement | null>>({});
  const topoSecoesRef = useRef<HTMLDivElement | null>(null);
  const categoriaInicialProcessada = useRef(false);
  const [parametrosBusca] = useSearchParams();

  useEffect(() => {
    apiRequest<Produto[]>("/catalogo")
      .then(setProdutos)
      .catch(() =>
        setErro("Não foi possível carregar o cardápio. Verifique se a API está em execução.")
      )
      .finally(() => setCarregando(false));
  }, []);

  useEffect(() => {
    if (!modalCafeAberto) return;
    function fecharComEsc(evento: KeyboardEvent) {
      if (evento.key === "Escape") setModalCafeAberto(false);
    }
    window.addEventListener("keydown", fecharComEsc);
    return () => window.removeEventListener("keydown", fecharComEsc);
  }, [modalCafeAberto]);

  const grupos = useMemo(() => {
    const mapa = new Map<string, Produto[]>();

    produtos.forEach((produto) => {
      const categoriaOriginal = produto.categoria || "Outros";
      const categoriaNome = rotulosCategorias[categoriaOriginal] || categoriaOriginal;
      const lista = mapa.get(categoriaNome) || [];
      lista.push(produto);
      mapa.set(categoriaNome, lista);
    });

    return Array.from(mapa.entries()).sort(([categoriaA], [categoriaB]) => {
      const indiceA = ordemCategorias.findIndex(
        (item) => rotulosCategorias[item] === categoriaA
      );
      const indiceB = ordemCategorias.findIndex(
        (item) => rotulosCategorias[item] === categoriaB
      );
      return (indiceA < 0 ? 999 : indiceA) - (indiceB < 0 ? 999 : indiceB);
    });
  }, [produtos]);

  const gruposFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return grupos;

    return grupos
      .map(([categoria, itens]) => [
        categoria,
        itens.filter((produto) =>
          `${produto.nome} ${produto.descricao || ""}`.toLowerCase().includes(termo)
        )
      ] as [string, Produto[]])
      .filter(([, itens]) => itens.length > 0);
  }, [busca, grupos]);

  useEffect(() => {
    if (gruposFiltrados.length === 0) return;

    const observer = new IntersectionObserver(
      (entradas) => {
        const visiveis = entradas
          .filter((entrada) => entrada.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visiveis[0]) {
          setCategoriaAtiva(visiveis[0].target.id);
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    Object.entries(secoesRef.current).forEach(([, secao]) => {
      if (secao) observer.observe(secao);
    });

    return () => observer.disconnect();
  }, [gruposFiltrados]);

  useEffect(() => {
    if (!categoriaAtiva || categoriaAtiva === "todas") return;
    const chip = document.querySelector<HTMLElement>(
      `[data-categoria-id="${categoriaAtiva}"]`
    );
    chip?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [categoriaAtiva]);

  useEffect(() => {
    const reduzirMovimento = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduzirMovimento) return;

    const observer = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            entrada.target.classList.add("cardapio-revelado");
            observer.unobserve(entrada.target);
          }
        });
      },
      { rootMargin: "0px 0px -8%", threshold: 0.12 }
    );

    document
      .querySelectorAll(".cardapio-reveal")
      .forEach((elemento) => observer.observe(elemento));

    return () => observer.disconnect();
  }, [carregando, gruposFiltrados]);

  function rolarParaTodas() {
    setCategoriaAtiva("todas");
    topoSecoesRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  function rolarParaCategoria(categoria: string) {
    const id = criarIdCategoria(categoria);
    setCategoriaAtiva(id);
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  useEffect(() => {
    if (carregando || erro || busca.trim() || categoriaInicialProcessada.current) return;

    const categoriaId = parametrosBusca.get("categoria");
    if (!categoriaId) return;

    const categoria = gruposFiltrados.find(
      ([nome]) =>
        criarIdCategoria(nome) === categoriaId ||
        (categoriaId === "bebidas-quentes" && criarIdCategoria(nome) === "bebidas")
    )?.[0];
    if (!categoria) return;

    const quadro = window.requestAnimationFrame(() => {
      categoriaInicialProcessada.current = true;
      rolarParaCategoria(categoria);
    });
    return () => window.cancelAnimationFrame(quadro);
  }, [busca, carregando, erro, gruposFiltrados, parametrosBusca]);

  function adicionarAoCarrinho(produto: Produto) {
    if (!produto.disponivelEstoque) return;
    adicionar(produto);
    setProdutoAdicionado(produto.idProduto);
    setMensagem(`${produto.nome} adicionado à sacola`);
    window.setTimeout(() => setProdutoAdicionado(null), 900);
    window.setTimeout(() => setMensagem(""), 1800);
  }

  const totalProdutos = useMemo(
    () => gruposFiltrados.reduce((soma, [, itens]) => soma + itens.length, 0),
    [gruposFiltrados]
  );

  return (
    <section className="cardapio-pagina">
      <header className="cardapio-cabecalho cardapio-reveal">
        <div className="cardapio-topo-selos">
          <p className="cardapio-eyebrow">Fornada artesanal · 06:00 às 20:00</p>
          <button
            type="button"
            className="cardapio-cafe-pill"
            onClick={() => setModalCafeAberto(true)}
            aria-label="Abrir animação especial do café da casa"
          >
            <span className="cardapio-cafe-pill-icone" aria-hidden="true">☕</span>
            <span>Café da Casa</span>
          </button>
        </div>

        <h1>
          O que sai <span>do forno.</span>
        </h1>
        <p>
          Pães de fermentação cuidadosa, doces de confeitaria e bebidas preparadas na hora
          para acompanhar o seu melhor momento.
        </p>
      </header>

      <div className="cardapio-busca cardapio-reveal" ref={topoSecoesRef}>
        <label htmlFor="cardapio-busca">Buscar produto</label>
        <div className="cardapio-busca-campo">
          <span aria-hidden="true">⌕</span>
          <input
            id="cardapio-busca"
            type="search"
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
            placeholder="Buscar pães, doces ou bebidas..."
          />
        </div>
      </div>

      {!carregando && !erro && gruposFiltrados.length > 0 && (
        <nav className="cardapio-chips" aria-label="Categorias do cardápio">
          <button
            type="button"
            className={categoriaAtiva === "todas" ? "cardapio-chip-ativo" : ""}
            onClick={rolarParaTodas}
          >
            Todos ({totalProdutos})
          </button>
          {gruposFiltrados.map(([categoria, itens]) => {
            const id = criarIdCategoria(categoria);
            return (
              <button
                type="button"
                key={categoria}
                data-categoria-id={id}
                className={categoriaAtiva === id ? "cardapio-chip-ativo" : ""}
                onClick={() => rolarParaCategoria(categoria)}
              >
                {categoria} ({itens.length})
              </button>
            );
          })}
        </nav>
      )}

      {carregando && (
        <div className="cardapio-grade" aria-label="Carregando cardápio">
          {Array.from({ length: 8 }).map((_, indice) => (
            <article className="cardapio-card cardapio-card-esqueleto" key={indice}>
              <div className="cardapio-esqueleto-imagem" />
              <div className="cardapio-esqueleto-linha" />
              <div className="cardapio-esqueleto-linha curta" />
            </article>
          ))}
        </div>
      )}

      {erro && (
        <p className="cardapio-estado cardapio-erro" role="alert">
          {erro}
        </p>
      )}

      {!carregando && !erro && gruposFiltrados.length === 0 && (
        <p className="cardapio-estado">Nenhum produto encontrado para esta busca.</p>
      )}

      {!carregando &&
        !erro &&
        gruposFiltrados.map(([categoria, itens]) => {
          const id = criarIdCategoria(categoria);
          const ehBebidas = id === "bebidas";

          return (
            <section
              className="cardapio-secao cardapio-reveal"
              id={id}
              key={categoria}
              ref={(elemento) => {
                secoesRef.current[id] = elemento;
              }}
            >
              <header className="cardapio-titulo-secao">
                <div className="cardapio-titulo-grupo">
                  <h2>{categoria}</h2>
                  <span className="cardapio-contador-secao">
                    {itens.length} {itens.length === 1 ? "opção" : "opções"}
                  </span>
                </div>

                {ehBebidas ? (
                  <button
                    type="button"
                    className="cardapio-cafe-trigger"
                    onClick={() => setModalCafeAberto(true)}
                    title="Clique para ver a animação do nosso café artesanal"
                    aria-label="Ver animação do café artesanal"
                  >
                    <span className="cardapio-cafe-icone-animado" aria-hidden="true">
                      ☕
                    </span>
                    <small>Café animado</small>
                  </button>
                ) : (
                  <span className="cardapio-secao-ornamento" aria-hidden="true">
                    ✦
                  </span>
                )}
              </header>

              <div className="cardapio-grade">
                {itens.map((produto, indice) => {
                  const indisponivel = !produto.disponivelEstoque;
                  const posicao = String(indice + 1).padStart(2, "0");
                  const badge = obterBadgeProduto(produto.nome);

                  return (
                    <article
                      className={`cardapio-card ${
                        indisponivel ? "cardapio-card-indisponivel" : ""
                      } cardapio-reveal`}
                      key={produto.idProduto}
                    >
                      <div className="cardapio-card-topo">
                        <span className="cardapio-numero">{posicao}</span>
                        {badge && <span className="cardapio-badge">{badge}</span>}
                      </div>

                      <ProductImage nome={produto.nome} />

                      <h3>{produto.nome}</h3>
                      <p className="cardapio-descricao">
                        {produto.descricao || "Preparado diariamente com carinho pela nossa padaria."}
                      </p>

                      {indisponivel ? (
                        <div className="cardapio-rodape">
                          <strong>{formatarMoeda(Number(produto.preco))}</strong>
                          <span className="cardapio-indisponivel">Indisponível hoje</span>
                        </div>
                      ) : (
                        <div className="cardapio-rodape">
                          <strong>{formatarMoeda(Number(produto.preco))}</strong>
                          <button
                            type="button"
                            className="cardapio-adicionar"
                            onClick={() => adicionarAoCarrinho(produto)}
                            aria-label={`Adicionar ${produto.nome} à sacola`}
                          >
                            {produtoAdicionado === produto.idProduto ? "✓" : "+"}
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}

      {modalCafeAberto && (
        <div
          className="cafe-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cafe-modal-titulo"
          onClick={() => setModalCafeAberto(false)}
        >
          <div
            className="cafe-modal-card"
            onClick={(evento) => evento.stopPropagation()}
          >
            <button
              type="button"
              className="cafe-modal-fechar"
              onClick={() => setModalCafeAberto(false)}
              aria-label="Fechar janela do café artesanal"
            >
              ×
            </button>

            <div className="cafe-animacao-palco" aria-hidden="true">
              <div className="cafe-aura-dourada" />
              <div className="cafe-grao cafe-grao-1" />
              <div className="cafe-grao cafe-grao-2" />
              <div className="cafe-grao cafe-grao-3" />

              <svg
                className="cafe-ilustracao-svg"
                viewBox="0 0 220 200"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  className="cafe-vapor-linha cafe-vapor-1"
                  d="M84 74 C76 58, 92 46, 84 28"
                  stroke="#E7C27D"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <path
                  className="cafe-vapor-linha cafe-vapor-2"
                  d="M110 70 C102 52, 118 38, 110 20"
                  stroke="#FCEFDC"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  className="cafe-vapor-linha cafe-vapor-3"
                  d="M136 74 C128 58, 144 46, 136 28"
                  stroke="#C9A45C"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />

                <ellipse cx="110" cy="166" rx="74" ry="13" fill="#2F241D" />
                <ellipse
                  cx="110"
                  cy="163"
                  rx="68"
                  ry="10"
                  fill="#3E3026"
                  stroke="#C9A45C"
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                />

                <path
                  d="M156 104 C180 104, 182 140, 152 142"
                  stroke="#E8DEC8"
                  strokeWidth="9"
                  strokeLinecap="round"
                />

                <path
                  d="M62 94 H158 L150 144 C147 156, 134 162, 110 162 C86 162, 73 156, 70 144 L62 94 Z"
                  fill="url(#xicaraGradiente)"
                />

                <ellipse cx="110" cy="94" rx="48" ry="12" fill="#FCEFDC" />
                <ellipse
                  className="cafe-crema-pulso"
                  cx="110"
                  cy="95"
                  rx="42"
                  ry="9.5"
                  fill="#6E3B1E"
                />
                <ellipse
                  cx="106"
                  cy="94"
                  rx="26"
                  ry="5"
                  fill="#C9A45C"
                  fillOpacity="0.65"
                />

                <defs>
                  <linearGradient
                    id="xicaraGradiente"
                    x1="62"
                    y1="94"
                    x2="158"
                    y2="162"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#FDFBF7" />
                    <stop offset="65%" stopColor="#E6DAC3" />
                    <stop offset="100%" stopColor="#C9B796" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            <span className="cafe-modal-tag">TORRA ESPECIAL DA CASA</span>
            <h2 id="cafe-modal-titulo">Café Passado na Hora</h2>
            <p>
              Grãos 100% Arábica selecionados e moídos a cada turno, com notas naturais de
              caramelo tostado, chocolate amargo e crema aveludada.
            </p>

            <div className="cafe-modal-acoes">
              <button
                type="button"
                className="cafe-modal-botao-principal"
                onClick={() => {
                  setModalCafeAberto(false);
                  rolarParaCategoria("Bebidas");
                }}
              >
                Explorar Bebidas
              </button>
              <button
                type="button"
                className="cafe-modal-botao-secundario"
                onClick={() => setModalCafeAberto(false)}
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="cardapio-toast" role="status" aria-live="polite" aria-atomic="true">
        {mensagem}
      </div>
    </section>
  );
}