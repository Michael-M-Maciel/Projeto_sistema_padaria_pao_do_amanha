import { useEffect, useState } from "react";

interface ProductImageProps {
  nome: string;
  imagem?: string;
}

const imagensPorNome: Record<string, string> = {
  "pão francês": "/assets/imagens/pao-frances.webp",
  croissant: "/assets/imagens/croissant.webp",
  "pão de queijo": "/assets/imagens/paodequeijo.webp"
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
