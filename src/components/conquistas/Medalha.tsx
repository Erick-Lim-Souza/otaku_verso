import { NOMES_NIVEL, type IconeConquista, type NivelMedalha } from "@/lib/medalhas";

// Medalha de conquista (08/12/2026): o mesmo ícone em toda a escada, e a moldura evolui com o nível.
// 1 Bronze: borda bronze e brilho discreto.
// 2 Prata: prata polida com faíscas ciano.
// 3 Ouro: ouro com louros e aura verde-esmeralda.
// 4 Diamante: cristal com asas, coroa no topo e partículas.
// Bloqueada: ícone apagado em cinza, com um cadeado pequeno no canto.
// Os enfeites usam "em": crescem junto com o tamanho da medalha. Animações em globals.css (bloco "Medalhas").

/** Ponto da curva de Bézier cúbica no instante t */
function bezier(t: number, p: number[][]) {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [0, 1].map((i) => k.reduce((s, c, j) => s + c * p[j][i], 0));
}
const CURVA_LOURO = [[46, 97], [16, 92], [2, 66], [9, 24]];

/** Louros dos dois lados (Ouro e Diamante): um ramo curvo com folhas para fora */
function Louros() {
  const folhas = [0.12, 0.27, 0.42, 0.57, 0.72, 0.87].map((t) => {
    const [x, y] = bezier(t, CURVA_LOURO);
    const [x2, y2] = bezier(Math.min(1, t + 0.02), CURVA_LOURO);
    const ang = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI;
    return { x, y, ang };
  });
  const ramo = (
    <g>
      <path d={`M${CURVA_LOURO[0].join(" ")} C ${CURVA_LOURO.slice(1).map((q) => q.join(" ")).join(", ")}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      {folhas.map(({ x, y, ang }, i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${ang})`}>
          <ellipse cx="2" cy="-5" rx="5.5" ry="2.4" transform="rotate(-35)" fill="currentColor" />
          <ellipse cx="2" cy="5" rx="5.5" ry="2.4" transform="rotate(35)" fill="currentColor" opacity="0.85" />
        </g>
      ))}
    </g>
  );
  return (
    <svg className="medalha-louros" viewBox="0 0 100 100" aria-hidden="true">
      {ramo}
      <g transform="translate(100 0) scale(-1 1)">{ramo}</g>
    </svg>
  );
}

/** Asas dos dois lados (Diamante): três penas em leque */
function Asas() {
  const asa = (
    <g>
      <path d="M30 52 C 18 48, 6 40, 1 24 C 9 30, 18 33, 30 38 Z" fill="currentColor" />
      <path d="M30 56 C 17 55, 6 50, 2 38 C 10 43, 19 45, 30 46 Z" fill="currentColor" opacity="0.85" />
      <path d="M30 60 C 19 61, 9 59, 5 51 C 12 54, 20 54, 30 53 Z" fill="currentColor" opacity="0.7" />
    </g>
  );
  return (
    <svg className="medalha-asas" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {asa}
      <g transform="translate(100 0) scale(-1 1)">{asa}</g>
    </svg>
  );
}

/** Coroa no topo (Diamante) */
function Coroa() {
  return (
    <svg className="medalha-coroa" viewBox="0 0 40 24" aria-hidden="true">
      <path d="M4 22 L2 6 L12 14 L20 2 L28 14 L38 6 L36 22 Z" fill="currentColor" />
      <circle cx="20" cy="15" r="3" fill="#38bdf8" />
    </svg>
  );
}

export default function Medalha({
  icone,
  nivel,
  liberada = true,
  tamanho = 56,
  enfeites = true,
  className = "",
}: {
  icone: IconeConquista;
  nivel: NivelMedalha;
  liberada?: boolean;
  /** largura em px do círculo da medalha */
  tamanho?: number;
  /** false em lugares pequenos (vitrine do perfil): só o anel */
  enfeites?: boolean;
  className?: string;
}) {
  const comEnfeites = enfeites && liberada;
  return (
    <span
      className={`medalha medalha-n${nivel} ${liberada ? "" : "medalha-bloqueada"} ${className}`}
      style={{ width: tamanho, height: tamanho, fontSize: tamanho }}
      title={liberada ? `Medalha ${NOMES_NIVEL[nivel]}` : undefined}
      aria-hidden="true"
    >
      {comEnfeites && nivel >= 3 && <Louros />}
      {comEnfeites && nivel === 4 && <Asas />}
      <span className="medalha-anel">
        <span className="medalha-miolo">
          {/* eslint-disable-next-line @next/next/no-img-element -- WebP local e pequeno, sem otimizador (05/12/2026) */}
          <img src={`/conquistas/${icone}.webp`} alt="" width={tamanho} height={tamanho} loading="lazy" decoding="async" draggable={false} />
        </span>
      </span>
      {comEnfeites && nivel >= 2 && <span className="medalha-faiscas" />}
      {comEnfeites && nivel === 4 && <Coroa />}
      {!liberada && <span className="medalha-cadeado">🔒</span>}
    </span>
  );
}
