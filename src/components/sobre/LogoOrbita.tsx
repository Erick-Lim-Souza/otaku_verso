import { Planeta } from "@/components/layout/Logo";

// Logo animada da página Sobre (06/12/2026): o planeta do OtakuVerso com naves dando voltas sem parar.
// As órbitas são elipses inclinadas: na metade da frente a nave passa por cima do planeta,
// na metade de trás passa por baixo (e fica um pouco menor). Tudo em CSS (classes .orbita-* no globals.css).
// Quem ativou "reduzir movimento" vê as naves paradas em volta do planeta.

// Cada órbita começa na ponta esquerda e percorre primeiro a metade da frente.
const ORBITA_A = { frente: "M 17.34 206.35 A 150 42 -18 0 0 302.66 113.65", tras: "M 302.66 113.65 A 150 42 -18 0 0 17.34 206.35" };
const ORBITA_B = { frente: "M 43.07 107.94 A 128 58 24 0 0 276.93 212.06", tras: "M 276.93 212.06 A 128 58 24 0 0 43.07 107.94" };

const NAVES = [
  { orbita: ORBITA_A, classe: "orbita-nave orbita-a", estilo: { animationDelay: "0s", "--parado": "22%" }, cor: "#00ff88" },
  { orbita: ORBITA_A, classe: "orbita-nave orbita-a", estilo: { animationDelay: "-4.5s", "--parado": "68%" }, cor: "#7CC4FF" },
  { orbita: ORBITA_B, classe: "orbita-nave orbita-b", estilo: { animationDelay: "-3s", "--parado": "40%" }, cor: "#FF8A3D" },
];

function Nave({ cor }: { cor: string }) {
  // Desenhada apontando para a direita: o navegador gira a nave para seguir a órbita.
  return (
    <svg width="42" height="22" viewBox="0 0 30 16" aria-hidden="true">
      <path className="orbita-fogo" d="M7 5.5 L0 8 L7 10.5 Z" fill="#FFD166" />
      <path d="M6 3 L11 1 L12 5 Z M6 13 L11 15 L12 11 Z" fill={cor} opacity="0.75" />
      <path d="M5 8 C5 4.5 12 3 20 3.5 C25 4 29 6 29 8 C29 10 25 12 20 12.5 C12 13 5 11.5 5 8 Z" fill="#E8FFF3" />
      <ellipse cx="21" cy="8" rx="3.6" ry="2.4" fill={cor} />
      <path d="M8 8 L17 8" stroke={cor} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export default function LogoOrbita() {
  return (
    <div className="orbita-caixa" role="img" aria-label="Logo do OtakuVerso: um planeta com naves em órbita">
      <span className="orbita-estrelas" aria-hidden="true" />
      <span className="orbita-brilho" aria-hidden="true" />
      {/* metade de trás das órbitas (atrás do planeta) */}
      <svg className="orbita-linhas" style={{ zIndex: 0 }} viewBox="0 0 320 320" aria-hidden="true">
        <path d={ORBITA_A.tras} />
        <path d={ORBITA_B.tras} />
      </svg>
      <span className="orbita-planeta" aria-hidden="true">
        <span className="planeta-flutuar">
          <Planeta tamanho={150} fundo="#0a0f0c" />
        </span>
      </span>
      {/* metade da frente das órbitas (por cima do planeta) */}
      <svg className="orbita-linhas" style={{ zIndex: 2 }} viewBox="0 0 320 320" aria-hidden="true">
        <path d={ORBITA_A.frente} />
        <path d={ORBITA_B.frente} />
      </svg>
      {NAVES.map((n, i) => (
        <span
          key={i}
          className={n.classe}
          style={{ offsetPath: `path("${n.orbita.frente} ${n.orbita.tras.replace(/^M [\d.]+ [\d.]+ /, "")}")`, ...n.estilo } as React.CSSProperties}
          aria-hidden="true"
        >
          <Nave cor={n.cor} />
        </span>
      ))}
    </div>
  );
}
