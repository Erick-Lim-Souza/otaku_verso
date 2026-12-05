import type { Metadata } from "next";
// import Image from "next/image"; // antes de 05/12/2026
import Image from "@/components/ui/Imagem"; // com plano B quando a imagem falha
import Link from "next/link";
import { JikanForaDoAr } from "@/lib/apis/jikan";
import { buscarNoticias, type Noticia } from "@/lib/noticias";

// export const metadata: Metadata = { title: "Notícias · OtakuVerso" }; // antes do template de título (layout.tsx)
export const metadata: Metadata = {
  title: "Notícias",
  description: "Notícias recentes sobre os animes mais populares da temporada.",
  alternates: { canonical: "/noticias" },
};

function dataBR(iso: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

export default async function Page() {
  let noticias: Noticia[] | null = null;
  let jikanFora = false;
  try {
    noticias = await buscarNoticias();
  } catch (erro) {
    jikanFora = erro instanceof JikanForaDoAr;
    console.error("Falha ao montar as notícias:", erro);
  }

  return (
    <main className="mx-auto flex max-w-[1100px] flex-col gap-8 px-5 py-12 md:px-10">
      <div>
        <h1 className="font-display text-5xl tracking-[0.02em] md:text-6xl">Notícias</h1>
        <p className="mt-2 text-suave">
          Novidades sobre os animes em alta, publicadas no MyAnimeList. Os textos estão em inglês e cada notícia abre no site original.
        </p>
      </div>

      {noticias === null ? (
        <p className="text-suave">
          {jikanFora
            ? "A fonte das notícias (MyAnimeList, via Jikan) não está respondendo agora. Tente de novo mais tarde."
            : "Não foi possível carregar as notícias agora. Tente recarregar em instantes."}
        </p>
      ) : noticias.length === 0 ? (
        <p className="text-suave">Nenhuma notícia encontrada no momento.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {noticias.map((n) => (
            <li key={n.id} className="flex gap-4 rounded-2xl border border-borda bg-painel p-4">
              {n.imagem && (
                <span className="relative hidden aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-lg bg-[#173A2A] sm:block">
                  <Image src={n.imagem} alt="" fill sizes="96px" className="object-cover" />
                </span>
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Link href={`/anime/${n.anime.id}`} className="w-fit text-xs font-extrabold tracking-[0.08em] text-neon hover:text-neon-claro">
                  {n.anime.titulo.toUpperCase()}
                </Link>
                <a href={n.url} target="_blank" rel="noopener noreferrer" className="font-display text-2xl leading-tight tracking-[0.02em] hover:text-neon">
                  {n.titulo}
                </a>
                {n.resumo && <p className="line-clamp-3 text-sm leading-relaxed text-texto-2">{n.resumo}</p>}
                <p className="mt-auto text-xs text-apagado">
                  {[dataBR(n.data), n.autor ? `por ${n.autor}` : null].filter(Boolean).join(" · ")}
                  {" · "}
                  <a href={n.url} target="_blank" rel="noopener noreferrer" className="font-bold text-neon hover:text-neon-claro">
                    Ler no MyAnimeList ↗
                  </a>
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="text-xs text-apagado">Fonte: MyAnimeList, via Jikan. Lista atualizada a cada hora.</p>
    </main>
  );
}
