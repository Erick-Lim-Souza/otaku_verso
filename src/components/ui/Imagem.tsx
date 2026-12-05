"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";

// Imagem com plano B (05/12/2026). Igual ao <Image> do Next, mas se a imagem não carregar
// (link quebrado, AniList fora do ar...) mostra um cartão no estilo do site com o nome da obra
// ou do personagem, tirado do texto alternativo ("Capa de X" vira "X"). Imagens decorativas
// (alt vazio) ficam só com o fundo.
export default function Imagem(props: ImageProps) {
  const [falhou, setFalhou] = useState(false);
  // Se o endereço mudar (outra obra no mesmo lugar), tenta de novo
  const [srcAnterior, setSrcAnterior] = useState(props.src);
  if (srcAnterior !== props.src) {
    setSrcAnterior(props.src);
    setFalhou(false);
  }

  if (falhou) {
    const nome = String(props.alt ?? "").replace(/^(Capa|Imagem|Foto) de /, "").trim();
    return (
      <span
        role={nome ? "img" : undefined}
        aria-label={nome ? String(props.alt) : undefined}
        aria-hidden={nome ? undefined : true}
        className={`${props.fill ? "absolute inset-0" : "block"} grid place-items-center overflow-hidden bg-gradient-to-br from-[#173A2A] via-painel to-fundo-escuro p-2 text-center`}
      >
        <span className="flex flex-col items-center gap-1.5">
          <span aria-hidden="true" className="text-2xl opacity-70">
            🪐
          </span>
          {nome && <span className="line-clamp-4 font-display text-base leading-tight tracking-[0.03em] text-texto-2">{nome}</span>}
        </span>
      </span>
    );
  }

  return (
    <Image
      {...props}
      alt={props.alt}
      onError={(e) => {
        setFalhou(true);
        props.onError?.(e);
      }}
    />
  );
}
