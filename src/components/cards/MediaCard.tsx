// import Image from "next/image"; // antes de 05/12/2026
import Image from "@/components/ui/Imagem"; // com plano B quando a imagem falha
import Link from "next/link";
import { formato, nota, rotaDaMidia, type Midia } from "@/lib/apis/anilist";
import SeloNaLista from "@/components/lista/SeloNaLista"; // selo "está na sua lista" (05/12/2026)

// Selo de tipo da obra (03/12/2026): uma cor por tipo para reconhecer de longe numa grade misturada.
const SELOS = {
  anime: { texto: "ANIME", classe: "bg-neon text-neon-escuro" },
  manga: { texto: "MANGÁ", classe: "bg-[#FF8A3D] text-[#2A1200]" },
  novel: { texto: "LIGHT NOVEL", classe: "bg-[#B9A2FF] text-[#1C1040]" },
};

export default function MediaCard({ midia }: { midia: Midia }) {
  const n = nota(midia.averageScore);
  const selo = midia.type === "ANIME" ? SELOS.anime : midia.format === "NOVEL" ? SELOS.novel : SELOS.manga;
  const ano = midia.seasonYear ?? midia.startDate?.year;
  // O formato desce para a linha do ano; em mangá comum e novel não repete o que o selo já diz.
  const detalheFormato = midia.format && midia.format !== "MANGA" && midia.format !== "NOVEL" ? formato(midia.format) : null;
  return (
    // Etapa 1: <article className="overflow-hidden rounded-[14px] border ..."> (sem link)
    // Etapa 1b: o card inteiro virou link para a página de detalhe
    // Antes das animações (04/12/2026): className="block overflow-hidden rounded-[14px] border border-borda bg-painel transition hover:border-neon/60"
    // Agora o card sobe, a borda brilha e a capa dá zoom (classes card-obra no globals.css).
    <Link
      href={rotaDaMidia(midia)}
      className="card-obra block overflow-hidden rounded-[14px] border border-borda bg-painel"
    >
      <div
        className="relative aspect-[2/3] overflow-hidden"
        style={{ backgroundColor: midia.coverImage.color ?? "#173A2A" }}
      >
        <Image
          src={midia.coverImage.large}
          alt={`Capa de ${midia.title.userPreferred}`}
          fill
          sizes="(max-width: 768px) 45vw, 180px"
          className="card-obra-capa object-cover" /* antes: "object-cover" */
        />
        {n && (
          <span className="absolute left-2 top-2 rounded-md bg-black/60 px-2 py-0.5 text-xs font-bold text-estrela">
            ★ <span className="text-white">{n}</span>
          </span>
        )}
        {/* Antes do selo de tipo (03/12/2026): o selo mostrava o formato.
        <span className="absolute right-2 top-2 rounded-md bg-neon px-2 py-0.5 text-[11px] font-extrabold text-neon-escuro">
          {formato(midia.format)}
        </span> */}
        <span className={`absolute right-2 top-2 rounded-md px-2 py-0.5 text-[11px] font-extrabold ${selo.classe}`}>
          {selo.texto}
        </span>
        <SeloNaLista mediaId={midia.id} />
      </div>
      <div className="px-3 pb-3 pt-2.5">
        <h3 className="truncate font-display text-[19px] tracking-[0.02em]">{midia.title.userPreferred}</h3>
        {/* Etapa 1: <p className="text-xs text-apagado">{midia.seasonYear ?? "—"}</p> */}
        {/* Etapa 1b: <p className="text-xs text-apagado">{midia.seasonYear ?? midia.startDate?.year ?? "—"}</p> */}
        <p className="truncate text-xs text-apagado">{[ano ?? "—", detalheFormato].filter(Boolean).join(" · ")}</p>
      </div>
    </Link>
  );
}
