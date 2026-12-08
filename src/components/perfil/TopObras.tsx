import Link from "next/link";
import Image from "@/components/ui/Imagem";
import { rotaDaMidia } from "@/lib/apis/anilist";
import { ROTULO_TIPO, type ObraDaVitrine } from "@/lib/vitrine";

// Top 5 obras favoritas (08/12/2026): pôster 2:3 com o tipo no canto e a posição (#1 a #5).
// verAdulto = false esconde a capa das obras +18 (quem visita não pode ver).
export default function TopObras({ obras, verAdulto }: { obras: ObraDaVitrine[]; verAdulto: boolean }) {
  return (
    <ol className="grid grid-cols-2 gap-4 sm:grid-cols-5">
      {obras.map((o) => {
        const escondida = o.adulto && !verAdulto;
        return (
          <li key={o.posicao}>
            <Link
              href={rotaDaMidia({ id: o.mediaId, type: o.tipo === "ANIME" ? "ANIME" : "MANGA", format: o.tipo === "NOVEL" ? "NOVEL" : o.formato })}
              className="card-obra group block overflow-hidden rounded-[14px] border border-borda bg-painel transition hover:border-neon/60"
            >
              <div className="relative aspect-[2/3] overflow-hidden bg-[#173A2A]">
                {escondida ? (
                  <span className="absolute inset-0 grid place-items-center text-sm font-extrabold text-apagado">Obra +18</span>
                ) : (
                  o.capa && <Image src={o.capa} alt={`Capa de ${o.titulo}`} fill sizes="(max-width: 640px) 45vw, 200px" className="card-obra-capa object-cover" />
                )}
                <span className="absolute left-2 top-2 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-extrabold tracking-[0.08em] text-texto">
                  {ROTULO_TIPO[o.tipo] ?? o.tipo}
                </span>
                <span className="absolute bottom-2 right-2 font-display text-3xl leading-none text-neon drop-shadow-[0_0_8px_rgba(0,255,136,0.7)]">
                  #{o.posicao}
                </span>
              </div>
              <p className="truncate px-3 py-2.5 font-display text-[17px] tracking-[0.02em]">{escondida ? "Obra +18" : o.titulo}</p>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
