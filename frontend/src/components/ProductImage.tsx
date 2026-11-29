import { useEffect, useState } from "react";

interface ProductImageProps {
  nome: string;
  imagem?: string;
}

const imagensPorNome: Record<string, string> = {
  "pão francês": "/assets/imagens/pao-frances.webp",
  croissant: "/assets/imagens/croissant.webp",
  "pão de queijo": "/assets/imagens/paodequeijo.webp",
  "pão doce": "/assets/imagens/pao-doce.webp",
  cuscuz: "/assets/imagens/cuscuz.webp",
  "bolo de chocolate": "/assets/imagens/bolo-chocolate.webp",
  "bolo de milho": "/assets/imagens/bolo-milho.webp",
  "café expresso": "/assets/imagens/cafe-expresso.webp",
  "café com leite": "/assets/imagens/cafe-leite.webp",
  capuccino: "/assets/imagens/capuccino.webp",
  chá: "/assets/imagens/cha.webp",
  sonho: "/assets/imagens/sonho.webp",
  "suco de acerola": "/assets/imagens/suco-acerola.webp",
  "suco de laranja": "/assets/imagens/suco-laranja.webp",
  "suco verde": "/assets/imagens/suco-verde.webp",
  "vitamina de banana": "/assets/imagens/vitamina-banana.webp"
};

export function ProductImage({ nome, imagem }: ProductImageProps) {
  const [falhou, setFalhou] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const nomeChave = nome.toLowerCase();
  const imagemLocal =
    imagem ||
    Object.entries(imagensPorNome).find(([parte]) => nomeChave.includes(parte))?.[1];

  useEffect(() => {
    setFalhou(false);
    setCarregando(Boolean(imagemLocal));
  }, [imagemLocal]);

  if (!imagemLocal || falhou) {
    const emoji = nomeChave.includes("café") || nomeChave.includes("capuccino")
      ? "☕"
      : nomeChave.includes("suco") || nomeChave.includes("vitamina")
        ? "🧃"
        : nomeChave.includes("queijo")
          ? "🧀"
          : nomeChave.includes("croissant")
            ? "🥐"
            : nomeChave.includes("bolo") || nomeChave.includes("sonho")
              ? "🍰"
              : "🥖";
    return (
      <div className="cardapio-produto-placeholder" role="img" aria-label={`Imagem de ${nome}`}>
        <span aria-hidden="true">{emoji}</span>
      </div>
    );
  }

  return (
    <div className="cardapio-imagem-wrap">
      {carregando && <div className="cardapio-imagem-skeleton" aria-hidden="true" />}
      <img
        className={carregando ? "cardapio-imagem-carregando" : "cardapio-imagem-pronta"}
        src={imagemLocal}
        alt={nome}
        width="700"
        height="470"
        loading="lazy"
        onLoad={() => setCarregando(false)}
        onError={() => setFalhou(true)}
      />
    </div>
  );
}
