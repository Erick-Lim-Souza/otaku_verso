import Link from "next/link";

// ---------------------------------------------------------------------------
// Logo anterior (reaproveitada do OtakuVerso antigo), trocada a pedido do Erick em 03/12/2026:
//
// export default function Logo({ tamanho = "normal" }: { tamanho?: "normal" | "grande" }) {
//   const grande = tamanho === "grande";
//   return (
//     <Link href="/" className="group flex shrink-0 items-center gap-3" aria-label="OtakuVerso, página inicial">
//       <span className="... rounded-xl bg-gradient-to-br from-[#00FF88] to-[#9D4EDD] ..."><span>O</span></span>
//       <span className="bg-clip-text ... text-transparent"
//             style={{ backgroundImage: "linear-gradient(to right, #00FF88, #4facfe, #9D4EDD, #FF6B35)" }}>
//         OtakuVerso
//       </span>
//     </Link>
//   );
// }
// ---------------------------------------------------------------------------

/**
 * Símbolo da logo (opção A, "Planeta em órbita"): o "O" de OTAKU vira um planeta com anel.
 * A metade de trás do anel fica atrás do planeta; a da frente passa por cima.
 */
export function Planeta({ tamanho = 40, fundo = "#0a0f0c" }: { tamanho?: number; fundo?: string }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="-32 -32 64 64" aria-hidden="true" className="shrink-0">
      <g transform="rotate(-20)">
        <path d="M-28 0 A28 9 0 0 1 28 0" fill="none" stroke="#00ff88" strokeWidth="3" opacity="0.55" />
        <circle r="17" fill="#00ff88" />
        <path d="M-28 0 A28 9 0 0 0 28 0" fill="none" stroke={fundo} strokeWidth="7" />
        <path d="M-28 0 A28 9 0 0 0 28 0" fill="none" stroke="#00ff88" strokeWidth="3" />
      </g>
    </svg>
  );
}

export default function Logo({ tamanho = "normal" }: { tamanho?: "normal" | "grande" }) {
  const grande = tamanho === "grande";
  return (
    // antes: className="group flex shrink-0 items-center"
    <Link href="/" className="logo-link group flex shrink-0 items-center" aria-label="OtakuVerso, página inicial">
      {/* Antes das animações: <span className="transition-transform duration-300 group-hover:rotate-12"> */}
      {/* Agora o planeta dá uma volta inteira ao passar o mouse (classe logo-link no globals.css). */}
      <span className="planeta-logo">
        <Planeta tamanho={grande ? 52 : 40} />
      </span>
      <span
        className={`-ml-0.5 font-display leading-none tracking-[0.06em] ${grande ? "text-[44px]" : "text-[34px]"}`}
        aria-hidden="true"
      >
        <span className="text-neon">TAKU</span>
        <span className="text-texto">VERSO</span>
      </span>
    </Link>
  );
}
