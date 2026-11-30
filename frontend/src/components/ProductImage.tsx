import { useEffect, useMemo, useState } from "react";

interface ProductImageProps {
  nome: string;
  imagem?: string;
}

const imagensPorNome: Record<string, string> = {
  "pão francês": "/assets/imagens/pao-frances.webp",
  "pão de queijo": "/assets/imagens/paodequeijo.webp",
  croissant: "/images/croissant",
  "pão australiano": "/images/pao-australiano",
  baguete: "/images/baguet",
  empada: "/images/empada-frango",
  coxinha: "/images/coxinha-frango",
  enroladinho: "/images/enroladinho-presunto-queijo",
  "broa de milho": "/images/broa-milho",
  sonho: "/images/sonho-creme",
  "bolo de chocolate": "/images/bolo-chocolate",
  tartelete: "/images/torta-limao",
  "bolo de cenoura": "/images/bolo-cenoura-chocolate",
  "bolo de fubá": "/images/bolo-fuba-goiabada",
  pudim: "/images/pudim-leite",
  carolina: "/images/carolina-doce-leite",
  "pastel de belém": "/images/pastel-belem",
  "café expresso": "/images/cafe-expresso",
  capuccino: "/images/capuccino",
  "café gelado": "/images/cafe-gelado",
  "suco natural de laranja": "/images/suco-laranja",
  "café com leite": "/images/cafe-com-leite",
  "chocolate quente": "/images/chocolate-quente",
  "suco natural de acerola": "/images/suco-acerola",
  "vitamina de morango": "/images/vitamina-morango",
};

const extensoesTeste = [".png", ".jpg", ".jpeg", ".webp"];

export function ProductImage({ nome, imagem }: ProductImageProps) {
  const [indiceCandidato, setIndiceCandidato] = useState(0);
  const [falhou, setFalhou] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const nomeChave = nome.toLowerCase();

  const candidatos = useMemo(() => {
    const base =
      imagem ||
      Object.entries(imagensPorNome).find(([parte]) => nomeChave.includes(parte))?.[1];

    if (!base) return [];
    if (/\.[a-z0-9]+$/i.test(base)) return [base];
    return extensoesTeste.map((ext) => `${base}${ext}`);
  }, [imagem, nomeChave]);

  const imagemAtual = candidatos[indiceCandidato];

  useEffect(() => {
    setIndiceCandidato(0);
    setFalhou(false);
    setCarregando(candidatos.length > 0);
  }, [candidatos]);

  if (!imagemAtual || falhou) {
    const emoji =
      nomeChave.includes("café") ||
      nomeChave.includes("capuccino") ||
      nomeChave.includes("chocolate quente")
        ? "☕"
        : nomeChave.includes("suco") || nomeChave.includes("vitamina")
          ? "🍊"
          : nomeChave.includes("queijo") ||
              nomeChave.includes("empada") ||
              nomeChave.includes("coxinha") ||
              nomeChave.includes("enroladinho")
            ? "🥐"
            : nomeChave.includes("croissant")
              ? "🥐"
              : nomeChave.includes("bolo") ||
                  nomeChave.includes("sonho") ||
                  nomeChave.includes("tartelete") ||
                  nomeChave.includes("pudim") ||
                  nomeChave.includes("carolina") ||
                  nomeChave.includes("pastel")
                ? "🍰"
                : "🥖";

    return (
      <div
        className="cardapio-produto-placeholder"
        role="img"
        aria-label={`Ilustração de ${nome}`}
      >
        <span aria-hidden="true">{emoji}</span>
        <small>Aguardando foto</small>
      </div>
    );
  }

  return (
    <div className="cardapio-imagem-wrap">
      {carregando && <div className="cardapio-imagem-skeleton" aria-hidden="true" />}
      <img
        className={carregando ? "cardapio-imagem-carregando" : "cardapio-imagem-pronta"}
        src={imagemAtual}
        alt={nome}
        width="700"
        height="470"
        loading="lazy"
        onLoad={() => setCarregando(false)}
        onError={() => {
          if (indiceCandidato + 1 < candidatos.length) {
            setIndiceCandidato((atual) => atual + 1);
          } else {
            setFalhou(true);
          }
        }}
      />
    </div>
  );
}