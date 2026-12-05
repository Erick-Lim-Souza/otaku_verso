// import Image from "next/image"; // antes de 05/12/2026
import Image from "@/components/ui/Imagem"; // com plano B quando a imagem falha
import { emblemaDaClasse } from "@/lib/jogador";
import { ehAvatarDoSite } from "@/lib/avatares";
import { molduraValida, type IdMoldura } from "@/lib/molduras";

// Versão anterior (antes dos avatares do site e das molduras, 04/12/2026):
// export default function Avatar({ foto, classe, tamanho, className = "" }: { ... }) {
//   return (
//     <span className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-neon/10 ${className}`}
//       style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.5 }} aria-hidden="true">
//       {foto ? <Image src={foto} alt="" fill sizes={`${tamanho}px`} className="object-cover" /> : emblemaDaClasse(classe)}
//     </span>
//   );
// }

/** O miolo do avatar: foto enviada, avatar do site ou o emblema da classe. */
function Miolo({ foto, classe, tamanho }: { foto?: string | null; classe?: string | null; tamanho: number }) {
  if (!foto) return <>{emblemaDaClasse(classe)}</>;
  // Os avatares do site são SVG locais: vão direto, sem passar pelo otimizador de imagens.
  return <Image src={foto} alt="" fill sizes={`${tamanho}px`} unoptimized={ehAvatarDoSite(foto)} className="object-cover" />;
}

/** Enfeites que passam para fora do círculo (não aparecem no modo simples, ex.: menu do topo). */
function Enfeites({ moldura, tamanho }: { moldura: IdMoldura; tamanho: number }) {
  const fs = { fontSize: Math.max(10, tamanho * 0.2) };
  switch (moldura) {
    case "orbita":
      return <span className="enfeite enfeite-orbita"><i /></span>;
    case "sakura":
      return <span className="enfeite enfeite-volta" style={fs}><i>🌸</i></span>;
    case "natal":
      return (
        <>
          <span className="enfeite enfeite-cair" style={{ ...fs, left: "12%" }}>❄️</span>
          <span className="enfeite enfeite-cair" style={{ ...fs, left: "62%", animationDelay: "1.1s" }}>❄️</span>
          <span className="enfeite" style={{ ...fs, right: "-8%", bottom: "-4%" }}>🎄</span>
        </>
      );
    case "ano-novo":
      return (
        <>
          <span className="enfeite enfeite-estourar" style={{ ...fs, left: "-10%", top: "-6%" }}>🎆</span>
          <span className="enfeite enfeite-estourar" style={{ ...fs, right: "-10%", top: "10%", animationDelay: "0.8s" }}>✨</span>
          <span className="enfeite enfeite-estourar" style={{ ...fs, left: "40%", bottom: "-12%", animationDelay: "1.6s" }}>🎇</span>
        </>
      );
    case "carnaval":
      return (
        <>
          <span className="enfeite enfeite-estourar" style={{ ...fs, left: "-10%", top: "4%" }}>🎉</span>
          <span className="enfeite enfeite-estourar" style={{ ...fs, right: "-10%", bottom: "4%", animationDelay: "1.2s" }}>🎊</span>
          <span className="enfeite" style={{ ...fs, right: "-6%", top: "-8%" }}>🎭</span>
        </>
      );
    case "halloween":
      return (
        <>
          <span className="enfeite enfeite-volta" style={fs}><i>🦇</i></span>
          <span className="enfeite" style={{ ...fs, right: "-8%", bottom: "-6%" }}>🎃</span>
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
    case "gatinho":
      return (
        <>
          <span className="enfeite enfeite-orelha" style={{ left: "4%" }} />
          <span className="enfeite enfeite-orelha" style={{ right: "4%", animationDelay: "0.4s" }} />
        </>
      );
    case "slime":
      return <span className="enfeite enfeite-slime"><i /></span>;
    case "gota":
      return <span className="enfeite enfeite-escorrer" style={{ ...fs, right: "4%", top: "-2%" }}>💧</span>;
    case "coracoes":
      return (
        <>
          <span className="enfeite enfeite-subir" style={{ ...fs, left: "-6%" }}>💗</span>
          <span className="enfeite enfeite-subir" style={{ ...fs, right: "-6%", animationDelay: "0.8s" }}>💖</span>
          <span className="enfeite enfeite-subir" style={{ ...fs, left: "40%", animationDelay: "1.6s" }}>💕</span>
        </>
      );
    default:
      return null;
  }
}

// Avatar do jogador. Sem "moldura" (undefined) desenha só o círculo, como antes.
// Com "moldura" (mesmo null = padrão Neon) desenha o anel animado; "simples" tira os enfeites.
export default function Avatar({
  foto,
  classe,
  tamanho,
  className = "",
  moldura,
  simples = false,
}: {
  foto?: string | null;
  classe?: string | null;
  tamanho: number;
  className?: string;
  moldura?: string | null;
  simples?: boolean;
}) {
  if (moldura === undefined) {
    return (
      <span
        className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-neon/10 ${className}`}
        style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.5 }}
        aria-hidden="true"
      >
        <Miolo foto={foto} classe={classe} tamanho={tamanho} />
      </span>
    );
  }

  const id = molduraValida(moldura);
  const anel = Math.max(2, Math.round(tamanho * 0.05));
  return (
    <span
      className={`moldura moldura-${id} ${className}`}
      style={{ width: tamanho, height: tamanho, ["--anel" as string]: `${anel}px` }}
      aria-hidden="true"
    >
      <span className="moldura-anel" />
      <span className="moldura-miolo grid place-items-center bg-neon/10" style={{ fontSize: tamanho * 0.45 }}>
        <Miolo foto={foto} classe={classe} tamanho={tamanho} />
      </span>
      {!simples && <Enfeites moldura={id} tamanho={tamanho} />}
    </span>
  );
}
