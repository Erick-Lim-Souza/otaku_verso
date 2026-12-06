import { Planeta } from "@/components/layout/Logo";

// Logo animada da página Sobre (06/12/2026): o planeta do OtakuVerso com naves dando voltas sem parar.
// As órbitas são elipses inclinadas: na metade da frente a nave passa por cima do planeta,
// na metade de trás passa por baixo (e fica um pouco menor).
//
// 1ª versão: naves em CSS (offset-path). Na prévia, as naves apareceram paradas para o Erick:
// com "reduzir movimento"/"efeitos de animação" desligados no aparelho, o CSS para tudo, e há navegadores
// sem suporte a offset-path. Agora o movimento é feito pelo próprio SVG (animateMotion), que funciona
// em qualquer navegador e não para. Cada nave existe duas vezes: uma na camada de trás e outra na da
// frente do planeta, e só uma fica visível em cada metade da volta.

// Cada órbita começa na ponta esquerda e percorre primeiro a metade da frente.
const ORBITA_A = { frente: "M 17.34 206.35 A 150 42 -18 0 0 302.66 113.65", tras: "M 302.66 113.65 A 150 42 -18 0 0 17.34 206.35" };
const ORBITA_B = { frente: "M 43.07 107.94 A 128 58 24 0 0 276.93 212.06", tras: "M 276.93 212.06 A 128 58 24 0 0 43.07 107.94" };
const voltaCompleta = (o: typeof ORBITA_A) => `${o.frente} ${o.tras.replace(/^M [\d.]+ [\d.]+ /, "")}`;

type NaveOrbita = { caminho: string; segundos: number; inicio: number; invertida?: boolean; cor: string };
const NAVES: NaveOrbita[] = [
  { caminho: voltaCompleta(ORBITA_A), segundos: 9, inicio: 0, cor: "#00ff88" },
  { caminho: voltaCompleta(ORBITA_A), segundos: 9, inicio: -4.5, cor: "#7CC4FF" },
  { caminho: voltaCompleta(ORBITA_B), segundos: 13, inicio: -3, invertida: true, cor: "#FF8A3D" },
];

function DesenhoNave({ cor }: { cor: string }) {
  // Desenhada apontando para a direita (o SVG gira a nave para seguir a órbita), centrada no 0,0.
  return (
    <g transform="translate(-15 -8)">
      <path className="orbita-fogo" d="M7 5.5 L0 8 L7 10.5 Z" fill="#FFD166" />
      <path d="M6 3 L11 1 L12 5 Z M6 13 L11 15 L12 11 Z" fill={cor} opacity="0.75" />
      <path d="M5 8 C5 4.5 12 3 20 3.5 C25 4 29 6 29 8 C29 10 25 12 20 12.5 C12 13 5 11.5 5 8 Z" fill="#E8FFF3" />
      <ellipse cx="21" cy="8" rx="3.6" ry="2.4" fill={cor} />
      <path d="M8 8 L17 8" stroke={cor} strokeWidth="1.4" strokeLinecap="round" />
    </g>
  );
}

/** Uma cópia da nave: na camada da frente aparece só na metade da frente da volta, e vice-versa. */
function Nave({ n, camada }: { n: NaveOrbita; camada: "frente" | "tras" }) {
  // Normal: 1ª metade do tempo = frente. Invertida (anda ao contrário): 1ª metade = trás.
  const primeiroNaFrente = !n.invertida;
  const visivelNoComeco = camada === "frente" ? primeiroNaFrente : !primeiroNaFrente;
  const dur = `${n.segundos}s`;
  const begin = `${n.inicio}s`;
  return (
    <g visibility={visivelNoComeco ? "visible" : "hidden"}>
      <animate
        attributeName="visibility"
        values={visivelNoComeco ? "visible;hidden" : "hidden;visible"}
        keyTimes="0;0.5"
        calcMode="discrete"
        dur={dur}
        begin={begin}
        repeatCount="indefinite"
      />
      <g>
        <animateMotion
          path={n.caminho}
          rotate="auto"
          dur={dur}
          begin={begin}
          repeatCount="indefinite"
          {...(n.invertida ? { keyPoints: "1;0", keyTimes: "0;1", calcMode: "linear" } : {})}
        />
        <g transform={camada === "frente" ? "scale(1.45)" : "scale(1.15)"} opacity={camada === "frente" ? 1 : 0.85} filter="url(#orbita-brilho-nave)">
          <DesenhoNave cor={n.cor} />
        </g>
      </g>
    </g>
  );
}

// 06/12/2026: também usada no carregamento, nas janelas e no 404. "tamanho" em pixels (o desenho escala junto),
// "fundo" = cor atrás do planeta (corta o anel da frente) e "decorativa" esconde dos leitores de tela.
export default function LogoOrbita({ tamanho = 320, fundo = "#0a0f0c", decorativa = false }: { tamanho?: number; fundo?: string; decorativa?: boolean }) {
  return (
    <div
      className="orbita-caixa"
      style={{ width: tamanho, height: tamanho }}
      {...(decorativa ? { "aria-hidden": true } : { role: "img", "aria-label": "Logo do OtakuVerso: um planeta com naves em órbita" })}
    >
      <span className="orbita-estrelas" aria-hidden="true" />
      <span className="orbita-brilho" aria-hidden="true" />
      <svg className="orbita-linhas" viewBox="0 0 320 320" aria-hidden="true">
        <defs>
          <filter id="orbita-brilho-nave" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#00ff88" floodOpacity="0.6" />
          </filter>
        </defs>
        {/* camada de trás: metade de trás das órbitas e as naves passando atrás do planeta */}
        <path className="orbita-trilha" d={ORBITA_A.tras} />
        <path className="orbita-trilha" d={ORBITA_B.tras} />
        {NAVES.map((n, i) => (
          <Nave key={`t${i}`} n={n} camada="tras" />
        ))}
        {/* o planeta */}
        <g className="orbita-planeta-svg">
          <svg x="85" y="85" width="150" height="150" viewBox="0 0 150 150" overflow="visible">
            <g className="planeta-flutuar">
              <Planeta tamanho={150} fundo={fundo} />
            </g>
          </svg>
        </g>
        {/* camada da frente */}
        <path className="orbita-trilha" d={ORBITA_A.frente} />
        <path className="orbita-trilha" d={ORBITA_B.frente} />
        {NAVES.map((n, i) => (
          <Nave key={`f${i}`} n={n} camada="frente" />
        ))}
      </svg>
    </div>
  );
}
