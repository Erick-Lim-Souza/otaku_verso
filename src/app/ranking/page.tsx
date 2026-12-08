import type { Metadata } from "next";
// import Image from "next/image"; // antes de 05/12/2026
import Image from "@/components/ui/Imagem"; // com plano B quando a imagem falha
import SeloNaLista from "@/components/lista/SeloNaLista"; // selo "está na sua lista" (05/12/2026)
import Link from "next/link";
import { formato, generos, nota, rotaDaMidia } from "@/lib/apis/anilist";
import { buscarCatalogo, lerFiltros, TIPOS, urlFiltros, type ResultadoCatalogo } from "@/lib/apis/anilist-catalogo";
import { verAdultoNaSessao } from "@/lib/conteudo-adulto";

// export const metadata: Metadata = { title: "Ranking · OtakuVerso" }; // antes do template de título (layout.tsx)
export const metadata: Metadata = {
  title: "Ranking",
  description: "Os animes, mangás e light novels mais bem avaliados de todos os tempos.",
  alternates: { canonical: "/ranking" },
};

const POR_PAGINA = 50;

// Melhores notas de todos os tempos. O mínimo de popularidade evita obras com poucas avaliações.
export default async function Page(props: PageProps<"/ranking">) {
  const filtros = { ...lerFiltros(await props.searchParams, "anime"), ordem: "nota" as const, genero: null, temporada: false };

  const verAdulto = await verAdultoNaSessao(); // 08/12/2026: +18 só para quem pode ver

  let resultado: ResultadoCatalogo | null = null;
  try {
    resultado = await buscarCatalogo(
      filtros,
      {
        popularidadeMin: filtros.tipo === "anime" ? 20000 : 5000,
        porPagina: POR_PAGINA,
      },
      verAdulto,
    );
  } catch (erro) {
    console.error("Falha ao buscar o ranking na AniList:", erro);
  }

  const inicio = (filtros.pagina - 1) * POR_PAGINA;
  const pilula = "rounded-full px-3.5 py-1.5 text-[13px]";

  return (
    <main className="mx-auto flex max-w-[1100px] flex-col gap-8 px-5 py-12 md:px-10">
      <div>
        <h1 className="font-display text-5xl tracking-[0.02em] md:text-6xl">Ranking</h1>
        <p className="mt-2 text-suave">As obras com as melhores notas de todos os tempos na AniList.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TIPOS.map((t) => (
          <Link
            key={t.valor}
            href={urlFiltros("/ranking", filtros, { tipo: t.valor, ordem: "populares" })}
            aria-current={filtros.tipo === t.valor ? "page" : undefined}
            className={
              filtros.tipo === t.valor
                ? `${pilula} bg-neon font-extrabold text-neon-escuro`
                : `${pilula} border border-borda font-bold text-suave hover:border-neon hover:text-neon`
            }
          >
            {t.rotulo}
          </Link>
        ))}
      </div>

      {resultado === null ? (
        <p className="text-suave">Não foi possível falar com a AniList agora. Tente recarregar em instantes.</p>
      ) : (
        <>
          <ol className="flex flex-col gap-2">
            {resultado.obras.map((m, i) => {
              const pos = inicio + i + 1;
              return (
                <li key={m.id}>
                  <Link
                    href={rotaDaMidia(m)}
                    className="flex items-center gap-4 rounded-[14px] border border-borda bg-painel p-3 transition hover:border-neon/60"
                  >
                    <span className={`w-12 text-center font-display text-3xl ${pos <= 3 ? "text-neon" : "text-[#5E7A6B]"}`}>
                      {pos}
                    </span>
                    <span
                      className="relative aspect-[2/3] w-12 shrink-0 overflow-hidden rounded-lg"
                      style={{ backgroundColor: m.coverImage.color ?? "#173A2A" }}
                    >
                      <Image src={m.coverImage.large} alt="" fill sizes="48px" className="object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-xl tracking-[0.02em]">{m.title.userPreferred}</span>
                      <span className="block truncate text-xs text-apagado">
                        {[formato(m.format), m.seasonYear ?? m.startDate?.year, generos(m.genres).slice(0, 3).join(", ")]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                      <SeloNaLista mediaId={m.id} className="mt-1 inline-block" />
                    </span>
                    {nota(m.averageScore) && (
                      <span className="font-display text-2xl text-estrela">★ {nota(m.averageScore)}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ol>

          <nav className="flex items-center justify-center gap-3" aria-label="Paginação">
            {filtros.pagina > 1 && (
              <Link
                href={urlFiltros("/ranking", filtros, { pagina: filtros.pagina - 1, ordem: "populares" })}
                className="rounded-xl border border-borda-forte px-5 py-2.5 font-bold hover:border-neon hover:text-neon"
              >
                ← Anterior
              </Link>
            )}
            <span className="text-sm text-apagado">
              Posições {inicio + 1} a {inicio + resultado.obras.length}
            </span>
            {resultado.temProxima && (
              <Link
                href={urlFiltros("/ranking", filtros, { pagina: filtros.pagina + 1, ordem: "populares" })}
                className="rounded-xl border border-borda-forte px-5 py-2.5 font-bold hover:border-neon hover:text-neon"
              >
                Próxima →
              </Link>
            )}
          </nav>
        </>
      )}
    </main>
  );
}
