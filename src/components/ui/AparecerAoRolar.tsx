"use client";

import { useEffect, useRef, useState } from "react";

// Faz o conteúdo surgir (deslizando de baixo) quando entra na tela ao rolar.
// Com a classe "cascata", os filhos surgem um depois do outro (regras em globals.css).
// Sem JavaScript ou com "menos movimento" ativado, o conteúdo aparece normalmente.
export default function AparecerAoRolar({
  children,
  className = "",
  como: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  como?: "div" | "section";
}) {
  const ref = useRef<HTMLElement>(null);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      // Navegador antigo: mostra logo em seguida (fora do corpo do efeito, como o React recomenda)
      const quadro = requestAnimationFrame(() => setVisivel(true));
      return () => cancelAnimationFrame(quadro);
    }
    const obs = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
          setVisivel(true);
          obs.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as React.Ref<HTMLDivElement>}
      data-aparecer={visivel ? "visivel" : "esperando"}
      className={`aparecer ${className}`}
    >
      {children}
    </Tag>
  );
}
