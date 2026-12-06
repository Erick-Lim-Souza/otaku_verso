// Carregamento animado com a logo (planeta em órbita): o planeta pulsa em neon e uma
// pequena lua dá voltas no anel. Quem pediu "menos movimento" no sistema vê tudo parado
// (regras em globals.css: .planeta-pulso e .planeta-lua).

// export function PlanetaAnimado({ tamanho = 96 }: { tamanho?: number }) { // antes da janela de boas-vindas
// "fundo" = cor atrás do planeta (corta o anel da frente); muda quando ele fica dentro de uma caixa
export function PlanetaAnimado({ tamanho = 96, fundo = "#0a0f0c" }: { tamanho?: number; fundo?: string }) {
  // Mesma órbita do anel da logo (elipse 28 x 9, inclinada -20°)
  const orbita = "M-28 0 A28 9 0 1 1 28 0 A28 9 0 1 1 -28 0";
  return (
    <svg width={tamanho} height={tamanho} viewBox="-34 -34 68 68" aria-hidden="true" className="planeta-pulso overflow-visible">
      <g transform="rotate(-20)">
        <path d="M-28 0 A28 9 0 0 1 28 0" fill="none" stroke="#00ff88" strokeWidth="3" opacity="0.55" />
        <circle r="17" fill="#00ff88" />
        {/* antes: stroke="#0a0f0c" */}
        <path d="M-28 0 A28 9 0 0 0 28 0" fill="none" stroke={fundo} strokeWidth="8" />
        <path d="M-28 0 A28 9 0 0 0 28 0" fill="none" stroke="#00ff88" strokeWidth="3" />
        <circle r="3.2" fill="#e8fff3" className="planeta-lua">
          <animateMotion dur="1.6s" repeatCount="indefinite" path={orbita} />
        </circle>
      </g>
    </svg>
  );
}

import LogoOrbita from "@/components/sobre/LogoOrbita";

/** Bloco de carregamento para o meio da página. */
export default function CarregandoPlaneta({ texto = "Carregando…" }: { texto?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center justify-center gap-4 py-24">
      {/* antes de 06/12/2026: <PlanetaAnimado /> (agora o planeta com as naves em órbita) */}
      <LogoOrbita tamanho={180} decorativa />
      <p className="font-display text-2xl tracking-[0.12em] text-neon">{texto}</p>
    </div>
  );
}

/** Janela por cima da tela inteira, usada enquanto um formulário é enviado. */
export function CarregandoTela({ texto = "Carregando…" }: { texto?: string }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-fundo/80 backdrop-blur-sm anim-surgir-rapido">
      <CarregandoPlaneta texto={texto} />
    </div>
  );
}
