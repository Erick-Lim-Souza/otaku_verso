// import Image from "next/image"; // antes de 05/12/2026
import Image from "@/components/ui/Imagem"; // com plano B quando a imagem falha
import { emblemaDaClasse } from "@/lib/jogador";
import { ehAvatarDoSite } from "@/lib/avatares";
import { molduraValida } from "@/lib/molduras";
import EnfeitesMoldura from "./EnfeitesMoldura";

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

// 08/12/2026: os enfeites (o que passa para fora do círculo) foram para EnfeitesMoldura.tsx,
// junto com as 42 molduras novas. Antes ficavam aqui, na função Enfeites.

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
      {!simples && <EnfeitesMoldura moldura={id} tamanho={tamanho} />}
    </span>
  );
}
