import { episodiosDoAnime, type EpisodioJikan } from "@/lib/apis/jikan";

// Lista de episódios (via Jikan). Adaptado do AnimeEpisodes do OtakuVerso antigo.
// Roda dentro de um <Suspense>: se a Jikan demorar ou cair, o resto da página não espera.

const VISIVEIS = 12;

function Linha({ ep }: { ep: EpisodioJikan }) {
  return (
    <li className="flex items-center gap-4 border-b border-borda px-5 py-3.5 last:border-b-0">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-neon/10 text-sm font-bold text-neon">{ep.mal_id}</span>
      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-texto-2">
        {ep.title || `Episódio ${ep.mal_id}`}
        {ep.filler && <span className="ml-2 text-xs font-bold text-estrela">fíler</span>}
        {ep.recap && <span className="ml-2 text-xs font-bold text-apagado">recapitulação</span>}
      </span>
      {ep.aired && (
        <span className="shrink-0 text-xs text-apagado">
          {new Date(ep.aired).toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" })}
        </span>
      )}
    </li>
  );
}

export default async function EpisodiosAnime({ idMal }: { idMal: number }) {
  let episodios: EpisodioJikan[] = [];
  try {
    episodios = await episodiosDoAnime(idMal);
  } catch (erro) {
    console.error("Episódios indisponíveis (Jikan):", erro);
    return null;
  }
  if (episodios.length === 0) return null;

  const primeiros = episodios.slice(0, VISIVEIS);
  const resto = episodios.slice(VISIVEIS);

  return (
    <section>
      <h2 className="mb-3 font-display text-[32px] tracking-[0.04em]">Episódios</h2>
      <div className="overflow-hidden rounded-2xl border border-borda bg-painel">
        <ul>
          {primeiros.map((ep) => (
            <Linha key={ep.mal_id} ep={ep} />
          ))}
        </ul>
        {resto.length > 0 && (
          <details className="group border-t border-borda">
            <summary className="cursor-pointer list-none py-3 text-center text-sm font-bold text-neon hover:bg-neon/10 group-open:hidden">
              Ver todos os episódios ({episodios.length})
            </summary>
            <ul>
              {resto.map((ep) => (
                <Linha key={ep.mal_id} ep={ep} />
              ))}
            </ul>
          </details>
        )}
      </div>
      <p className="mt-2 text-xs text-apagado">Títulos dos episódios: MyAnimeList, via Jikan.</p>
    </section>
  );
}
