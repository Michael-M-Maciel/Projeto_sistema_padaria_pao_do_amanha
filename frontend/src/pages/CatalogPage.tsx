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
  "Bebidas": "Bebidas Quentes",
  "Bebidas Quentes": "Bebidas Quentes",
  "Sucos": "Sucos e Vitaminas",
  "Sucos e Vitaminas": "Sucos e Vitaminas"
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

export function CatalogPage() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [categoriaAtiva, setCategoriaAtiva] = useState("");
  const [produtoAdicionado, setProdutoAdicionado] = useState<number | null>(null);
  const [mensagem, setMensagem] = useState("");
  const { adicionar } = useCart();
  const secoesRef = useRef<Record<string, HTMLElement | null>>({});
  const categoriaInicialProcessada = useRef(false);
  const [parametrosBusca] = useSearchParams();

  useEffect(() => {
    apiRequest<Produto[]>("/catalogo")
      .then(setProdutos)
      .catch((falha: Error) =>
        setErro("Não foi possível carregar o cardápio. Verifique se a API está em execução.")
      )
      .finally(() => setCarregando(false));
  }, []);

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
      const indiceA = ordemCategorias.findIndex((item) =>
        rotulosCategorias[item] === categoriaA
      );
      const indiceB = ordemCategorias.findIndex((item) =>
        rotulosCategorias[item] === categoriaB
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
          `${produto.nome} ${produto.descricao || ""}`
            .toLowerCase()
            .includes(termo)
        )
      ] as [string, Produto[]])
      .filter(([, itens]) => itens.length > 0);
  }, [busca, grupos]);

  useEffect(() => {
    if (gruposFiltrados.length > 0 && !categoriaAtiva) {
      setCategoriaAtiva(criarIdCategoria(gruposFiltrados[0][0]));
    }
  }, [gruposFiltrados, categoriaAtiva]);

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
    if (!categoriaAtiva) return;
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
    const categoria = gruposFiltrados.find(
      ([nome]) => criarIdCategoria(nome) === categoriaId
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
    setMensagem(`Adicionado à sacola: ${produto.nome}`);
    window.setTimeout(() => setProdutoAdicionado(null), 900);
    window.setTimeout(() => setMensagem(""), 2500);
  }

  return (
    <section className="cardapio-pagina">
      <header className="cardapio-cabecalho cardapio-reveal">
        <p className="cardapio-eyebrow">Para comer agora</p>
        <h1>O que sai <span>do forno.</span></h1>
        <p>
          Pães, doces e bebidas preparados todos os dias para acompanhar o seu melhor momento.
        </p>
      </header>

      <div className="cardapio-busca cardapio-reveal">
        <label htmlFor="cardapio-busca">Buscar produto</label>
        <div className="cardapio-busca-campo">
          <span aria-hidden="true">⌕</span>
          <input
            id="cardapio-busca"
            type="search"
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
            placeholder="Buscar produto..."
          />
        </div>
      </div>

      {!carregando && !erro && gruposFiltrados.length > 0 && (
        <nav className="cardapio-chips" aria-label="Categorias do cardápio">
          {gruposFiltrados.map(([categoria]) => {
            const id = criarIdCategoria(categoria);
            return (
              <button
                type="button"
                key={categoria}
                data-categoria-id={id}
                className={categoriaAtiva === id ? "cardapio-chip-ativo" : ""}
                onClick={() => rolarParaCategoria(categoria)}
              >
                {categoria}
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

      {erro && <p className="cardapio-estado cardapio-erro" role="alert">{erro}</p>}

      {!carregando && !erro && gruposFiltrados.length === 0 && (
        <p className="cardapio-estado">Nenhum produto encontrado para esta busca.</p>
      )}

      {!carregando && !erro && gruposFiltrados.map(([categoria, itens], indiceGrupo) => {
        const id = criarIdCategoria(categoria);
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
              <h2>{categoria}</h2>
              <span aria-hidden="true">♨</span>
            </header>

            <div className="cardapio-grade">
              {itens.map((produto, indice) => {
                const indisponivel = !produto.disponivelEstoque;
                const posicao = String(indice + 1).padStart(2, "0");
                const badge =
                  produto.nome.toLowerCase().includes("croissant")
                    ? "Mais pedido"
                    : produto.nome.toLowerCase().includes("sonho")
                      ? "Especial"
                      : null;

                return (
                  <article
                    className={`cardapio-card cardapio-card-tom-${(indice + indiceGrupo) % 4} ${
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
                      {produto.descricao || "Preparado com carinho pela nossa padaria."}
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

      <div className="cardapio-toast" role="status" aria-live="polite" aria-atomic="true">
        {mensagem}
      </div>
    </section>
  );
}
