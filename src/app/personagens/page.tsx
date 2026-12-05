import type { Metadata } from "next";
// import Image from "next/image"; // antes de 05/12/2026
import Image from "@/components/ui/Imagem"; // com plano B quando a imagem falha
import Link from "next/link";
import { buscarPersonagens, type PersonagemResumo } from "@/lib/apis/anilist-personagens";

// export const metadata: Metadata = { title: "Personagens · OtakuVerso" }; // antes do template de título (layout.tsx)
export const metadata: Metadata = {
  title: "Personagens",
  description: "Os personagens mais populares de animes e mangás, com dubladores e as obras em que aparecem.",
  alternates: { canonical: "/personagens" },
};

function um(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

function url(q: string | null, pagina: number) {
  const p = new URLSearchParams();
  if (q) p.set("q", q);
  if (pagina > 1) p.set("pagina", String(pagina));
  const s = p.toString();
  return s ? `/personagens?${s}` : "/personagens";
}

export default async function Page(props: PageProps<"/personagens">) {
  const sp = await props.searchParams;
  const q = um(sp.q)?.trim().slice(0, 100) || null;
  const n = Number(um(sp.pagina));
  const pagina = Number.isInteger(n) && n > 0 && n <= 200 ? n : 1;

  let dados: { personagens: PersonagemResumo[]; temProxima: boolean } | null = null;
  try {
    dados = await buscarPersonagens(pagina, q);
  } catch (erro) {
    console.error("Falha ao buscar personagens na AniList:", erro);
  }

  return (
    <main className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 py-12 md:px-10">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-5xl tracking-[0.02em] md:text-6xl">Personagens</h1>
          <p className="mt-2 text-suave">
            {q ? `Resultados para "${q}"` : "Os personagens mais favoritados pela comunidade da AniList."}
          </p>
        </div>
        <form action="/personagens" method="get" role="search" className="w-full max-w-[360px]">
          <label htmlFor="busca-personagem" className="sr-only">
            Buscar personagem
          </label>
          <div className="flex h-11 items-center gap-2 rounded-[10px] border border-borda bg-painel pl-3 pr-1">
            <input
              id="busca-personagem"
              name="q"
              type="search"
              defaultValue={q ?? ""}
              maxLength={100}
              placeholder="Buscar personagem…"
              className="min-w-0 flex-1 bg-transparent text-sm text-texto outline-none placeholder:text-apagado"
            />
            <button type="submit" className="h-9 rounded-lg bg-neon px-4 text-sm font-extrabold text-neon-escuro hover:bg-neon-claro">
              Buscar
            </button>
          </div>
        </form>
      </div>

      {dados === null ? (
        <p className="text-suave">Não foi possível falar com a AniList agora. Tente recarregar em instantes.</p>
      ) : dados.personagens.length === 0 ? (
        <p className="text-suave">Nenhum personagem encontrado.</p>
      ) : (
        <>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-5">
            {dados.personagens.map((p, i) => (
              <Link
                key={p.id}
                href={`/personagens/${p.id}`}
                className="block overflow-hidden rounded-[14px] border border-borda bg-painel transition hover:border-neon/60"
              >
                <div className="relative aspect-[2/3] bg-[#173A2A]">
                  {p.image.large && (
                    <Image src={p.image.large} alt={`Imagem de ${p.name.userPreferred}`} fill sizes="180px" className="object-cover" />
                  )}
                  {!q && (
                    <span className="absolute left-2 top-2 rounded-md bg-black/60 px-2 py-0.5 font-display text-lg text-neon">
                      #{(pagina - 1) * 36 + i + 1}
                    </span>
                  )}
                </div>
                <div className="px-3 pb-3 pt-2.5">
                  <h2 className="truncate font-display text-[19px] tracking-[0.02em]">{p.name.userPreferred}</h2>
                  {p.favourites != null && (
                    <p className="text-xs text-apagado">♥ {p.favourites.toLocaleString("pt-BR")} favoritos</p>
                  )}
                </div>
              </Link>
            ))}
          </div>

          <nav className="flex items-center justify-center gap-3" aria-label="Paginação">
            {pagina > 1 && (
              <Link href={url(q, pagina - 1)} className="rounded-xl border border-borda-forte px-5 py-2.5 font-bold hover:border-neon hover:text-neon">
                ← Anterior
              </Link>
            )}
            <span className="text-sm text-apagado">Página {pagina}</span>
            {dados.temProxima && (
              <Link href={url(q, pagina + 1)} className="rounded-xl border border-borda-forte px-5 py-2.5 font-bold hover:border-neon hover:text-neon">
                Próxima →
              </Link>
            )}
          </nav>
        </>
      )}
    </main>
  );
}
