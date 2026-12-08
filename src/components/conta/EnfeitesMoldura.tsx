// Enfeites das molduras: o que passa para fora do círculo do avatar (08/12/2026).
// Antes ficavam dentro de Avatar.tsx (função Enfeites). Só aparecem no modo completo (perfil,
// configurações, Top 100), nunca no menu do topo nem nos comentários ("simples").
// Tudo em CSS e SVG desenhado aqui (sem imagens), com as animações no globals.css (.enf-*).
// Os SVG usam o "espaço do avatar": 0..100 é o círculo, centro (50, 50), raio 50.
// Sem id dentro dos SVG (gradiente, textPath): o mesmo avatar aparece várias vezes na página.
import type { CSSProperties, ReactNode } from "react";
import type { IdMoldura } from "@/lib/molduras";

type P = { left?: string; top?: string; right?: string; bottom?: string; delay?: number; cor?: string; tam?: string };

/** SVG por cima do avatar, com 30% de folga em cada lado. */
function Svg({ children, className = "", atras = false }: { children: ReactNode; className?: string; atras?: boolean }) {
  return (
    <svg
      className={`enfeite enf-svg ${atras ? "enf-atras" : ""} ${className}`}
      viewBox="-30 -30 160 160"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/** Pontinhos animados (brasas, estrelas, confetes...). */
function Pontos({ classe, itens }: { classe: string; itens: P[] }) {
  return (
    <>
      {itens.map((p, i) => (
        <span
          key={i}
          className={`enfeite enf-ponto ${classe}`}
          style={{
            left: p.left,
            top: p.top,
            right: p.right,
            bottom: p.bottom,
            background: p.cor,
            width: p.tam,
            height: p.tam,
            animationDelay: p.delay ? `${p.delay}s` : undefined,
          }}
        />
      ))}
    </>
  );
}

/** Texto animado (letras, onomatopeias, emoji). */
function Texto({ children, classe = "", style }: { children: ReactNode; classe?: string; style: CSSProperties }) {
  return (
    <span className={`enfeite ${classe}`} style={style}>
      {children}
    </span>
  );
}

const ponto = (ang: number, r: number) => [50 + r * Math.cos((ang * Math.PI) / 180), 50 + r * Math.sin((ang * Math.PI) / 180)];
const arred = (n: number) => Math.round(n * 10) / 10;

/** Contorno irregular em volta do círculo (raios, fumaça). */
function contornoIrregular(raio: number, variacao: number, semente: number) {
  const pts: string[] = [];
  for (let k = 0; k <= 36; k++) {
    const j = (((k * 37 + semente * 11) % 13) / 12 - 0.5) * 2 * variacao;
    const [x, y] = ponto(k * 10, raio + (k === 36 ? (((semente * 11) % 13) / 12 - 0.5) * 2 * variacao : j));
    pts.push(`${arred(x)},${arred(y)}`);
  }
  return pts.join(" ");
}

const RUNAS = "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ";
const KATAKANA = ["アカサ01", "タナハ10", "マヤラ0", "ワイキ1", "シチニ01", "ヒミリ10", "ウクス0", "ツヌフ1", "ムユル01", "エケセ10"];

export default function EnfeitesMoldura({ moldura, tamanho }: { moldura: IdMoldura; tamanho: number }) {
  const fs = { fontSize: Math.max(10, tamanho * 0.2) };
  const fsP = { fontSize: Math.max(8, tamanho * 0.13) };

  switch (moldura) {
    // ---------------------------------------------------------------- Clássicas & Elementais
    case "orbita":
      return <span className="enfeite enfeite-orbita"><i /></span>;
    case "fogo":
      return (
        <>
          <span className="enfeite enf-chamas" />
          <Pontos
            classe="enf-subir"
            itens={[
              { left: "8%", bottom: "20%", cor: "#ffb300" },
              { left: "30%", bottom: "-4%", cor: "#ff6d00", delay: 0.7 },
              { left: "62%", bottom: "-6%", cor: "#ffd54f", delay: 1.3 },
              { left: "88%", bottom: "18%", cor: "#ff3d00", delay: 0.4 },
              { left: "48%", bottom: "-8%", cor: "#ffb300", delay: 1.8 },
            ]}
          />
        </>
      );
    case "gelo":
      return (
        <>
          <span className="enfeite enf-nevoa enf-nevoa-gelo" />
          <Svg>
            {Array.from({ length: 10 }, (_, k) => {
              const a = k * 36 - 90;
              const [x1, y1] = ponto(a - 7, 49);
              const [x2, y2] = ponto(a + 7, 49);
              const [xt, yt] = ponto(a, k % 2 ? 60 : 66);
              return (
                <polygon
                  key={k}
                  points={`${arred(x1)},${arred(y1)} ${arred(xt)},${arred(yt)} ${arred(x2)},${arred(y2)}`}
                  fill="#bdf0ff"
                  fillOpacity="0.85"
                  stroke="#ffffff"
                  strokeWidth="0.8"
                />
              );
            })}
          </Svg>
          <Texto classe="enfeite-cair enf-floco" style={{ ...fsP, left: "14%" }}>❄</Texto>
          <Texto classe="enfeite-cair enf-floco" style={{ ...fsP, left: "70%", animationDelay: "1.3s" }}>❄</Texto>
        </>
      );
    case "galaxia":
      return (
        <>
          <span className="enfeite enf-nebulosa enf-atras" />
          <span className="enfeite enf-cadente" />
          <Pontos
            classe="enf-piscar"
            itens={[
              { left: "-8%", top: "18%", cor: "#fff" },
              { right: "-6%", top: "60%", cor: "#e0e7ff", delay: 0.6 },
              { left: "70%", top: "-8%", cor: "#fff", delay: 1.2 },
              { left: "12%", bottom: "-6%", cor: "#f5d0fe", delay: 0.9 },
            ]}
          />
        </>
      );
    case "tempestade":
      return (
        <>
          <Svg className="enf-raios">
            <polyline points={contornoIrregular(55, 5, 1)} fill="none" stroke="#38bdf8" strokeWidth="1.8" strokeLinejoin="round" className="enf-raio" />
            <polyline points={contornoIrregular(58, 6, 4)} fill="none" stroke="#a78bfa" strokeWidth="1.3" strokeLinejoin="round" className="enf-raio enf-raio-2" />
          </Svg>
          <Pontos
            classe="enf-faisca"
            itens={[
              { left: "-6%", top: "30%", cor: "#e0f2fe" },
              { right: "-4%", top: "12%", cor: "#c4b5fd", delay: 0.35 },
              { left: "60%", bottom: "-6%", cor: "#e0f2fe", delay: 0.7 },
            ]}
          />
        </>
      );
    case "dourado":
      return (
        <>
          <Svg>
            {[false, true].map((espelho) => (
              <g key={String(espelho)} transform={espelho ? "translate(100 0) scale(-1 1)" : undefined}>
                <path
                  d="M2 46 C-8 30 -18 22 -28 20 C-22 26 -22 30 -20 33 C-26 32 -30 34 -32 38 C-24 38 -20 40 -18 43 C-24 44 -27 47 -28 51 C-18 49 -10 50 2 56 Z"
                  fill="#e8b923"
                  stroke="#fff3b0"
                  strokeWidth="0.8"
                />
              </g>
            ))}
            <polygon points="50,-12 54,-3 63,-3 56,3 58,12 50,7 42,12 44,3 37,-3 46,-3" fill="#ffd166" stroke="#fff3b0" strokeWidth="0.6" />
          </Svg>
          <Pontos
            classe="enf-piscar"
            itens={[
              { left: "-10%", top: "64%", cor: "#ffe680" },
              { right: "-10%", top: "70%", cor: "#ffd166", delay: 0.8 },
              { left: "46%", bottom: "-10%", cor: "#fff3b0", delay: 1.4 },
            ]}
          />
        </>
      );

    // ---------------------------------------------------------------- Anime & Otaku
    case "aura-ki":
      return (
        <>
          <span className="enfeite enf-aura enf-atras" />
          <Pontos
            classe="enf-linha-subir"
            itens={[
              { left: "-4%", bottom: "10%" },
              { left: "16%", bottom: "-6%", delay: 0.3 },
              { left: "80%", bottom: "-6%", delay: 0.6 },
              { left: "100%", bottom: "12%", delay: 0.15 },
              { left: "48%", bottom: "-10%", delay: 0.45 },
            ]}
          />
          <Pontos
            classe="enf-faisca"
            itens={[
              { left: "-8%", top: "20%", cor: "#fef9c3" },
              { right: "-8%", top: "36%", cor: "#e0f2fe", delay: 0.4 },
            ]}
          />
        </>
      );
    case "hud":
      return (
        <>
          <Svg>
            <circle cx="50" cy="50" r="56" fill="none" stroke="#22d3ee" strokeWidth="1.2" strokeDasharray="6 4" className="enf-gira" />
            <circle cx="50" cy="50" r="61" fill="none" stroke="#67e8f9" strokeWidth="1.6" strokeDasharray="18 10 2 10" className="enf-gira-inv" />
            {[0, 1, 2, 3].map((k) => (
              <rect key={k} x={-14} y={36 + k * 7} width={[8, 5, 10, 6][k]} height="3" fill="#22d3ee" className="enf-barra-dados" style={{ animationDelay: `${k * 0.3}s` }} />
            ))}
            {[0, 1, 2, 3].map((k) => (
              <rect key={`d${k}`} x={106 + (10 - [6, 9, 4, 8][k])} y={36 + k * 7} width={[6, 9, 4, 8][k]} height="3" fill="#22d3ee" className="enf-barra-dados" style={{ animationDelay: `${0.5 + k * 0.3}s` }} />
            ))}
          </Svg>
          <span className="enfeite enf-scanner"><i /></span>
        </>
      );
    case "dragao":
      return (
        <>
          <Svg>
            {/* corpo enrolado: da esquerda embaixo, passando pela esquerda e pelo topo, até a direita */}
            <path d="M21.5 99.4 A57 57 0 1 1 99.4 21.5" fill="none" stroke="#6d28d9" strokeWidth="10" strokeLinecap="round" />
            <path d="M21.5 99.4 A57 57 0 1 1 99.4 21.5" fill="none" stroke="#a78bfa" strokeWidth="10" strokeDasharray="2 5" strokeOpacity="0.6" />
            <path d="M18 106 A63 63 0 1 1 104 16" fill="none" stroke="#fbbf24" strokeWidth="3" strokeDasharray="3 6" />
            <g transform="translate(99 21) rotate(-30)">
              <path d="M-7 -7 L13 -4 L19 1 L13 6 L-7 7 Z" fill="#7c3aed" stroke="#fbbf24" strokeWidth="0.8" />
              <path d="M-3 -6 L-10 -17 L3 -7 Z" fill="#fbbf24" />
              <circle cx="6" cy="-1" r="2" fill="#fde047" className="enf-olho" />
            </g>
          </Svg>
          <Pontos
            classe="enf-subir"
            itens={[
              { right: "-12%", top: "4%", cor: "#fb923c" },
              { right: "-4%", top: "-6%", cor: "#fbbf24", delay: 0.8 },
              { right: "-16%", top: "12%", cor: "#f97316", delay: 1.5 },
            ]}
          />
        </>
      );
    case "vampiro":
      return (
        <>
          <span className="enfeite enf-nevoa-vermelha enf-atras" />
          <Svg>
            {[false, true].map((espelho) => (
              <g key={String(espelho)} transform={espelho ? "translate(100 0) scale(-1 1)" : undefined}>
                <path
                  className="enf-asa"
                  style={{ animationDelay: espelho ? "0.2s" : undefined }}
                  d="M6 44 C-4 22 -22 16 -36 20 C-29 28 -29 36 -25 43 C-19 39 -13 41 -11 49 C-5 45 1 47 4 56 Z"
                  fill="#450a0a"
                  stroke="#ef4444"
                  strokeWidth="0.9"
                />
              </g>
            ))}
          </Svg>
          <Pontos
            classe="enf-gota-cair"
            itens={[
              { left: "38%", bottom: "-2%", cor: "#dc2626" },
              { left: "58%", bottom: "-2%", cor: "#b91c1c", delay: 1.1 },
            ]}
          />
        </>
      );
    case "runas":
      return (
        <>
          <Svg className="enf-runas">
            <g className="enf-gira-lento">
              <circle cx="50" cy="50" r="58" fill="none" stroke="#10b981" strokeOpacity="0.5" strokeWidth="0.8" />
              <circle cx="50" cy="50" r="66" fill="none" stroke="#10b981" strokeOpacity="0.5" strokeWidth="0.8" />
              {Array.from(RUNAS).map((r, k) => (
                <text key={k} x="50" y="-10" fontSize="6.5" fill="#6ee7b7" textAnchor="middle" transform={`rotate(${k * 15} 50 50)`}>
                  {r}
                </text>
              ))}
            </g>
          </Svg>
          <Pontos
            classe="enf-flutuar-luz"
            itens={[
              { left: "-10%", top: "40%", cor: "#a7f3d0" },
              { right: "-10%", top: "24%", cor: "#6ee7b7", delay: 1 },
              { left: "30%", bottom: "-12%", cor: "#d1fae5", delay: 2 },
            ]}
          />
        </>
      );

    // ---------------------------------------------------------------- Engraçadas & Gamer
    case "gatinho":
      return (
        <>
          <span className="enfeite enfeite-orelha" style={{ left: "4%" }} />
          <span className="enfeite enfeite-orelha" style={{ right: "4%", animationDelay: "0.4s" }} />
          <Svg>
            <g className="enf-patinha">
              <ellipse cx="92" cy="96" rx="11" ry="9" fill="#fff" stroke="#ff9ec4" strokeWidth="1.2" />
              <ellipse cx="92" cy="98" rx="5" ry="4" fill="#ff9ec4" />
              <circle cx="85" cy="90" r="2" fill="#ff9ec4" />
              <circle cx="92" cy="88" r="2" fill="#ff9ec4" />
              <circle cx="99" cy="90" r="2" fill="#ff9ec4" />
            </g>
          </Svg>
          <Pontos
            classe="enf-piscar"
            itens={[
              { left: "-8%", top: "52%", cor: "#ffe4f0" },
              { right: "-6%", top: "40%", cor: "#fff", delay: 0.9 },
            ]}
          />
        </>
      );
    case "slime":
      return (
        <>
          <span className="enfeite enfeite-slime"><i /></span>
          <Pontos
            classe="enf-gotinha"
            itens={[
              { left: "-4%", top: "60%", cor: "#00ff88" },
              { right: "-4%", top: "30%", cor: "#7dffc0", delay: 0.8 },
            ]}
          />
        </>
      );
    case "gota":
      return <span className="enfeite enfeite-escorrer" style={{ ...fs, right: "4%", top: "-2%" }}>💧</span>;
    case "coracoes":
      return (
        <>
          <Svg>
            <polyline points="-22,50 -14,50 -11,42 -7,60 -3,46 0,50 6,50" fill="none" stroke="#ec4899" strokeWidth="1.4" className="enf-ecg" />
            <polyline points="94,50 100,50 103,42 107,60 111,46 114,50 122,50" fill="none" stroke="#ec4899" strokeWidth="1.4" className="enf-ecg" style={{ animationDelay: "0.6s" }} />
          </Svg>
          <span className="enfeite enfeite-subir" style={{ ...fs, left: "-6%" }}>💗</span>
          <span className="enfeite enfeite-subir" style={{ ...fs, right: "-6%", animationDelay: "0.8s" }}>💖</span>
          <span className="enfeite enfeite-subir" style={{ ...fs, left: "40%", animationDelay: "1.6s" }}>💕</span>
        </>
      );
    case "raiva":
      return (
        <>
          <span className="enfeite enf-chamas enf-chamas-raiva" />
          <Svg>
            <g className="enf-batida">
              {[0, 90, 180, 270].map((a) => (
                <path key={a} d="M-3 -10 Q-3 -3 -10 -3" transform={`translate(92 4) rotate(${a})`} fill="none" stroke="#ef4444" strokeWidth="3.2" strokeLinecap="round" />
              ))}
            </g>
          </Svg>
        </>
      );
    case "rgb":
      return (
        <Pontos
          classe="enf-pixel"
          itens={[
            { left: "-10%", top: "70%", cor: "#22d3ee" },
            { left: "-16%", top: "80%", cor: "#a855f7", delay: 0.25 },
            { right: "-10%", top: "14%", cor: "#00ff88", delay: 0.5 },
            { right: "-16%", top: "24%", cor: "#facc15", delay: 0.75 },
            { left: "84%", bottom: "-10%", cor: "#ec4899", delay: 1 },
          ]}
        />
      );

    // ---------------------------------------------------------------- Festivas & Eventos
    case "natal":
      return (
        <>
          <Svg>
            {Array.from({ length: 12 }, (_, k) => {
              const [x, y] = ponto(k * 30 + 15, 55);
              const cores = ["#ef4444", "#facc15", "#22c55e", "#3b82f6"];
              return <circle key={k} cx={arred(x)} cy={arred(y)} r="2.6" fill={cores[k % 4]} className={k % 2 ? "enf-luz-a" : "enf-luz-b"} />;
            })}
            <g transform="rotate(-12 50 0)">
              <path d="M26 6 Q44 -34 86 -14 Q70 -8 74 6 Z" fill="#dc2626" />
              <rect x="22" y="1" width="56" height="10" rx="5" fill="#f8fafc" />
              <circle cx="87" cy="-14" r="5.5" fill="#f8fafc" />
            </g>
          </Svg>
          <Texto classe="enfeite-cair enf-floco" style={{ ...fsP, left: "12%" }}>❄</Texto>
          <Texto classe="enfeite-cair enf-floco" style={{ ...fsP, left: "64%", animationDelay: "1.1s" }}>❄</Texto>
        </>
      );
    case "ano-novo":
      return (
        <>
          <Svg atras>
            {[
              [0, 4, "#ffd166", 0],
              [98, 10, "#f472b6", 0.8],
              [52, -18, "#22d3ee", 1.6],
            ].map(([cx, cy, cor, d]) => (
              <g key={String(cor)} className="enf-fogos" style={{ animationDelay: `${d}s` }}>
                {Array.from({ length: 10 }, (_, k) => {
                  const a = (k * 36 * Math.PI) / 180;
                  return (
                    <line
                      key={k}
                      x1={arred(Number(cx) + 4 * Math.cos(a))}
                      y1={arred(Number(cy) + 4 * Math.sin(a))}
                      x2={arred(Number(cx) + 15 * Math.cos(a))}
                      y2={arred(Number(cy) + 15 * Math.sin(a))}
                      stroke={String(cor)}
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  );
                })}
              </g>
            ))}
          </Svg>
          <Pontos
            classe="enf-confete"
            itens={[
              { left: "6%", top: "-6%", cor: "#ffd166" },
              { left: "34%", top: "-8%", cor: "#fff3b0", delay: 0.9 },
              { left: "70%", top: "-6%", cor: "#ffd166", delay: 1.7 },
              { left: "92%", top: "4%", cor: "#e8b923", delay: 0.4 },
            ]}
          />
        </>
      );
    case "carnaval":
      return (
        <>
          <Svg className="enf-serpentinas">
            <path d="M-14 20 q6 -8 12 0 t12 0 t12 0" fill="none" stroke="#ff3d7f" strokeWidth="2" strokeLinecap="round" />
            <path d="M84 104 q6 -8 12 0 t12 0" fill="none" stroke="#4fc3ff" strokeWidth="2" strokeLinecap="round" />
            <path d="M100 -6 q-4 8 0 14 t0 14" fill="none" stroke="#ffd166" strokeWidth="2" strokeLinecap="round" />
          </Svg>
          <Pontos
            classe="enf-confete"
            itens={[
              { left: "0%", top: "-8%", cor: "#ff3d7f" },
              { left: "28%", top: "-10%", cor: "#00ff88", delay: 0.6 },
              { left: "58%", top: "-8%", cor: "#ffd166", delay: 1.2 },
              { left: "86%", top: "-4%", cor: "#4fc3ff", delay: 1.8 },
              { left: "44%", top: "-12%", cor: "#b9a2ff", delay: 2.2 },
            ]}
          />
          <span className="enfeite" style={{ ...fs, left: "-8%", bottom: "-6%" }}>🎭</span>
        </>
      );
    case "halloween":
      return (
        <>
          <span className="enfeite enf-nevoa enf-nevoa-halloween" />
          <Svg>
            <g className="enf-flutuar">
              <path d="M-14 6 C-14 -10 6 -10 6 6 L6 16 L2 13 L-2 16 L-6 13 L-10 16 L-14 13 Z" fill="#f1f5f9" fillOpacity="0.92" />
              <circle cx="-7" cy="2" r="1.5" fill="#1e1b4b" />
              <circle cx="-1" cy="2" r="1.5" fill="#1e1b4b" />
            </g>
            <g>
              <ellipse cx="96" cy="98" rx="14" ry="11" fill="#f97316" stroke="#c2410c" strokeWidth="1" />
              <path d="M96 87 q0 -6 4 -7" fill="none" stroke="#16a34a" strokeWidth="2.4" strokeLinecap="round" />
              <g className="enf-olho" fill="#fde047">
                <polygon points="89,95 93,95 91,91" />
                <polygon points="99,95 103,95 101,91" />
                <path d="M88 101 L104 101 L101 105 L97 102 L95 105 L91 102 Z" />
              </g>
            </g>
          </Svg>
          <span className="enfeite enfeite-volta" style={fsP}><i>🦇</i></span>
        </>
      );
    case "sakura":
      return (
        <>
          <Svg>
            <path d="M-20 -6 C0 -4 14 2 28 -2 M6 -3 C10 -12 16 -16 22 -18" fill="none" stroke="#7c4a2d" strokeWidth="2.2" strokeLinecap="round" />
            {[
              [-6, -6],
              [12, -2],
              [26, -4],
              [20, -18],
            ].map(([cx, cy]) => (
              <g key={`${cx}${cy}`}>
                {[0, 72, 144, 216, 288].map((a) => (
                  <circle key={a} cx={cx + 3 * Math.cos((a * Math.PI) / 180)} cy={cy + 3 * Math.sin((a * Math.PI) / 180)} r="2.6" fill="#ffb7d5" />
                ))}
                <circle cx={cx} cy={cy} r="1.4" fill="#ff6fa5" />
              </g>
            ))}
          </Svg>
          <Pontos
            classe="enf-petala"
            itens={[
              { left: "4%", top: "-6%", cor: "#ffb7d5" },
              { left: "30%", top: "-10%", cor: "#ffd6e6", delay: 1 },
              { left: "60%", top: "-8%", cor: "#ff9ec4", delay: 2 },
              { left: "-8%", top: "20%", cor: "#ffd6e6", delay: 2.8 },
            ]}
          />
        </>
      );
    case "festa-junina":
      return (
        <>
          <svg className="enfeite enfeite-bandeirinhas" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 2 Q50 12 100 2" stroke="#d9c7a0" strokeWidth="1.2" fill="none" />
            {["#e0213f", "#ffd166", "#1f9e5a", "#4fc3ff", "#ff7fbf", "#ff7a00"].map((c, i) => {
              const x = 6 + i * 16;
              const y = 2 + 10 * (1 - Math.pow((x - 50) / 50, 2)) * 0.9;
              return <path key={c} d={`M${x - 5} ${y} L${x + 5} ${y} L${x} ${y + 11} Z`} fill={c} />;
            })}
          </svg>
          <span className="enfeite" style={{ ...fs, right: "-8%", bottom: "-6%" }}>🌽</span>
        </>
      );
    case "copa":
      return <span className="enfeite enfeite-quicar" style={{ ...fs, right: "-6%", bottom: "-4%" }}>⚽</span>;

    // ---------------------------------------------------------------- Isekai & RPG
    case "portal":
      return (
        <>
          <span className="enfeite enf-vortice enf-atras" />
          {[
            [-60, -20],
            [62, -40],
            [70, 50],
            [-56, 58],
            [0, -70],
          ].map(([dx, dy], i) => (
            <span
              key={i}
              className="enfeite enf-ponto enf-sugar"
              style={{ left: "50%", top: "50%", background: i % 2 ? "#22d3ee" : "#c4b5fd", ["--dx" as string]: `${dx}%`, ["--dy" as string]: `${dy}%`, animationDelay: `${i * 0.45}s` }}
            />
          ))}
        </>
      );
    case "espadas":
      return (
        <>
          <Svg atras>
            {[45, -45].map((r) => (
              <g key={r} transform={`rotate(${r} 50 50)`}>
                <polygon points="46,-22 50,-32 54,-22 54,94 46,94" fill="#cbd5e1" stroke="#f8fafc" strokeWidth="0.8" />
                <rect x="47" y="-20" width="6" height="10" fill="#ffffff" fillOpacity="0.8" className="enf-brilho-lamina" style={{ animationDelay: r > 0 ? "0s" : "1.2s" }} />
                <rect x="36" y="94" width="28" height="5" rx="2" fill="#d4a017" />
                <rect x="47.5" y="99" width="5" height="16" fill="#5b3a1e" />
                <circle cx="50" cy="118" r="4" fill="#d4a017" />
              </g>
            ))}
          </Svg>
          <Svg>
            <path d="M38 98 L62 98 L62 108 Q62 118 50 124 Q38 118 38 108 Z" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="1.2" />
            <text x="50" y="114" fontSize="11" fontWeight="900" fill="#facc15" textAnchor="middle">S</text>
          </Svg>
          <Pontos
            classe="enf-faisca"
            itens={[
              { left: "-14%", top: "-12%", cor: "#fef3c7" },
              { right: "-14%", top: "-12%", cor: "#fff", delay: 0.5 },
            ]}
          />
        </>
      );
    case "grimorio":
      return (
        <>
          <Svg>
            <circle cx="50" cy="50" r="57" fill="none" stroke="#e8b923" strokeWidth="1.4" strokeDasharray="1 3" className="enf-gira-lento" />
            {[
              [-26, 30, -12, 0],
              [104, 34, 12, 1.2],
            ].map(([x, y, r, d]) => (
              <g key={x} className="enf-flutuar" style={{ animationDelay: `${d}s` }}>
                <rect x={x} y={y} width="20" height="26" rx="1.5" fill="#fdf6e3" stroke="#e8b923" strokeWidth="0.8" transform={`rotate(${r} ${x + 10} ${y + 13})`} />
                {[0, 1, 2, 3].map((k) => (
                  <line key={k} x1={x + 4} x2={x + 16} y1={y + 6 + k * 5} y2={y + 6 + k * 5} stroke="#c9a227" strokeWidth="0.8" transform={`rotate(${r} ${x + 10} ${y + 13})`} />
                ))}
              </g>
            ))}
          </Svg>
          <Texto classe="enfeite-subir enf-glifo" style={{ ...fsP, left: "-10%" }}>ᛟ</Texto>
          <Texto classe="enfeite-subir enf-glifo" style={{ ...fsP, right: "-10%", animationDelay: "0.8s" }}>✦</Texto>
          <Texto classe="enfeite-subir enf-glifo" style={{ ...fsP, left: "46%", animationDelay: "1.6s" }}>☽</Texto>
        </>
      );
    case "cristal":
      return (
        <>
          {[-60, 12, 84, 156, 228].map((a, i) => {
            const [x, y] = ponto(a, 64);
            return (
              <span key={a} className="enfeite enf-cristal" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.55}s` }}>
                <svg viewBox="0 0 10 16" aria-hidden="true">
                  <polygon points="5,0 10,6 5,16 0,6" fill="#2dd4bf" stroke="#ccfbf1" strokeWidth="0.6" />
                  <polygon points="5,0 10,6 5,6" fill="#99f6e4" />
                </svg>
              </span>
            );
          })}
        </>
      );

    // ---------------------------------------------------------------- Mangá & Leitura
    case "manga":
      return (
        <>
          <Svg className="enf-linhas-impacto">
            {Array.from({ length: 28 }, (_, k) => {
              const [x1, y1] = ponto(k * (360 / 28), 54);
              const [x2, y2] = ponto(k * (360 / 28), k % 2 ? 64 : 70);
              return <line key={k} x1={arred(x1)} y1={arred(y1)} x2={arred(x2)} y2={arred(y2)} stroke={k % 3 ? "#f5f5f5" : "#a3a3a3"} strokeWidth="1" />;
            })}
          </Svg>
          <Texto classe="enf-onomatopeia" style={{ ...fsP, left: "-22%", top: "8%" }}>ドン</Texto>
          <Texto classe="enf-onomatopeia" style={{ ...fsP, right: "-22%", bottom: "6%", animationDelay: "0.2s" }}>ゴゴ</Texto>
        </>
      );
    case "marca-pagina":
      return (
        <Svg>
          <polygon points="70,-10 82,-10 82,24 76,19 70,24" fill="#1aff6e" stroke="#04140c" strokeWidth="0.6" />
          <polygon points="70,-10 82,-10 76,-4" fill="#0fbf52" />
          <g className="enf-pendulo">
            <line x1="76" y1="20" x2="76" y2="30" stroke="#e8b923" strokeWidth="0.9" />
            <circle cx="76" cy="33" r="3.5" fill="#ffd166" stroke="#b8860b" strokeWidth="0.8" />
          </g>
        </Svg>
      );
    case "sumi-e":
      return (
        <>
          <Svg className="enf-tinta">
            <circle cx="50" cy="50" r="55" fill="none" stroke="#0a0a0a" strokeWidth="7" strokeLinecap="round" className="enf-pincel" />
            <circle cx="50" cy="50" r="59" fill="none" stroke="#0a0a0a" strokeWidth="2" strokeLinecap="round" className="enf-pincel enf-pincel-2" />
          </Svg>
          <Pontos
            classe="enf-respingo"
            itens={[
              { left: "-10%", top: "70%", cor: "#1aff6e" },
              { right: "-8%", top: "10%", cor: "#ffd166", delay: 0.7 },
              { left: "80%", bottom: "-8%", cor: "#1aff6e", delay: 1.4 },
            ]}
          />
        </>
      );
    case "sistema":
      return (
        <>
          <Svg className="enf-glitch">
            {["M-8 12 V-8 H12", "M88 -8 H108 V12", "M108 88 V108 H88", "M12 108 H-8 V88"].map((d) => (
              <path key={d} d={d} fill="none" stroke="#60a5fa" strokeWidth="2" />
            ))}
          </Svg>
          <Texto classe="enf-level-up" style={{ fontSize: Math.max(7, tamanho * 0.1), left: "50%", bottom: "-16%" }}>
            LEVEL UP
          </Texto>
        </>
      );

    // ---------------------------------------------------------------- Cyberpunk & Sci-Fi
    case "reator":
      return (
        <Svg>
          <g className="enf-engrenagem">
            {Array.from({ length: 12 }, (_, k) => (
              <rect key={k} x="46" y="-12" width="8" height="9" rx="1" fill="#3f3f46" stroke="#1aff6e" strokeOpacity="0.5" strokeWidth="0.6" transform={`rotate(${k * 30} 50 50)`} />
            ))}
            <circle cx="50" cy="50" r="56" fill="none" stroke="#27272a" strokeWidth="5" />
          </g>
        </Svg>
      );
    case "codigo":
      return (
        <span className="enfeite enf-codigo">
          {KATAKANA.map((t, i) => (
            <i key={i} style={{ left: `${4 + i * 9.6}%`, animationDelay: `${(i * 0.37) % 2}s`, fontSize: Math.max(6, tamanho * 0.07) }}>
              {t}
            </i>
          ))}
        </span>
      );
    case "equalizador":
      return (
        <>
          {Array.from({ length: 24 }, (_, k) => (
            <span key={k} className="enfeite enf-eq" style={{ transform: `rotate(${k * 15}deg)` }}>
              <i style={{ animationDelay: `${((k * 7) % 10) * 0.08}s`, background: k % 2 ? "#a855f7" : "#22d3ee" }} />
            </span>
          ))}
        </>
      );
    case "eclipse":
      return <span className="enfeite enf-acrecao enf-atras" />;

    // ---------------------------------------------------------------- Memes & Reações
    case "afk":
      return (
        <>
          <Svg>
            <path d="M24 8 Q50 -30 94 14 Q78 2 76 8 Z" fill="#3b82f6" />
            <rect x="21" y="3" width="58" height="9" rx="4.5" fill="#bfdbfe" />
            <circle cx="95" cy="16" r="5" fill="#f8fafc" />
            <g fill="#f1f5f9" fillOpacity="0.92">
              <circle cx="36" cy="104" r="9" />
              <circle cx="50" cy="100" r="12" />
              <circle cx="65" cy="104" r="9" />
              <rect x="30" y="104" width="42" height="9" rx="4.5" />
            </g>
          </Svg>
          <Texto classe="enf-zzz" style={{ ...fsP, right: "-6%", top: "0%" }}>Z</Texto>
          <Texto classe="enf-zzz" style={{ ...fsP, right: "-6%", top: "0%", animationDelay: "1s" }}>Z</Texto>
          <Texto classe="enf-zzz" style={{ ...fsP, right: "-6%", top: "0%", animationDelay: "2s" }}>z</Texto>
        </>
      );
    case "oculos":
      return (
        <Svg>
          <g className="enf-oculos">
            <rect x="16" y="0" width="68" height="4" fill="#0a0a0a" />
            <rect x="19" y="4" width="27" height="12" fill="#0a0a0a" />
            <rect x="22" y="16" width="21" height="4" fill="#0a0a0a" />
            <rect x="54" y="4" width="27" height="12" fill="#0a0a0a" />
            <rect x="57" y="16" width="21" height="4" fill="#0a0a0a" />
            <g fill="#ffffff" className="enf-brilho-pixel">
              <rect x="23" y="6" width="4" height="4" />
              <rect x="27" y="10" width="4" height="4" />
              <rect x="58" y="6" width="4" height="4" />
              <rect x="62" y="10" width="4" height="4" />
            </g>
          </g>
        </Svg>
      );
    case "carregando":
      return (
        <Svg>
          <g className="enf-gira">
            <circle cx="50" cy="50" r="56" fill="none" stroke="#22d3ee" strokeWidth="4" strokeLinecap="round" className="enf-spinner" />
          </g>
          <g transform="translate(96 2)" fill="none" stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round">
            <path d="M-9 -2 a12 12 0 0 1 18 0" className="enf-wifi" style={{ animationDelay: "0.8s" }} />
            <path d="M-5.5 2 a7 7 0 0 1 11 0" className="enf-wifi" style={{ animationDelay: "0.4s" }} />
            <circle cx="0" cy="6" r="1.4" fill="#e2e8f0" stroke="none" />
          </g>
        </Svg>
      );
    case "confuso":
      return (
        <>
          <Texto classe="enf-interrogacao" style={{ ...fs, left: "14%", top: "-30%", color: "#f472b6" }}>?</Texto>
          <Texto classe="enf-interrogacao" style={{ ...fs, left: "42%", top: "-38%", color: "#facc15", animationDelay: "0.3s" }}>?</Texto>
          <Texto classe="enf-interrogacao" style={{ ...fs, left: "70%", top: "-30%", color: "#60a5fa", animationDelay: "0.6s" }}>?</Texto>
          <Svg>
            <g className="enf-gira" style={{ transformOrigin: "100px 86px" }}>
              <path d="M100 86 m-1.5 0 a1.5 1.5 0 1 1 3 0 a3 3 0 1 1 -6 0 a4.5 4.5 0 1 1 9 0 a6 6 0 1 1 -12 0" fill="none" stroke="#e2e8f0" strokeWidth="1.4" />
            </g>
          </Svg>
        </>
      );
    default:
      return null;
  }
}
