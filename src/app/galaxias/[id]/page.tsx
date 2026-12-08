import Link from "next/link";
import { notFound } from "next/navigation";
import MediaCard from "@/components/cards/MediaCard";
import { buscarCatalogo, lerFiltros, TIPOS, urlFiltros, type ResultadoCatalogo } from "@/lib/apis/anilist-catalogo";
import { verAdultoNaSessao } from "@/lib/conteudo-adulto";
import { acharGalaxia } from "@/lib/galaxias";

export async function generateMetadata(props: PageProps<"/galaxias/[id]">) {
  const g = acharGalaxia((await props.params).id);
  // return { title: g ? `${g.nome} · OtakuVerso` : "Galáxia não encontrada · OtakuVerso" }; // antes do template
  if (!g) return { title: "Galáxia não encontrada" };
  return { title: g.nome, description: g.descricao, alternates: { canonical: `/galaxias/${g.id}` } };
}

export default async function Page(props: PageProps<"/galaxias/[id]">) {
  const g = acharGalaxia((await props.params).id);
  if (!g) notFound();

  const lidos = lerFiltros(await props.searchParams, "anime");
  const filtros = { ...lidos, ordem: g.ordem, genero: null, temporada: false, q: null };
  const base = `/galaxias/${g.id}`;

  let resultado: ResultadoCatalogo | null = null;
  try {
    resultado = await buscarCatalogo(filtros, g.extras, await verAdultoNaSessao()); // 08/12/2026: +18 só para quem pode ver
  } catch (erro) {
    console.error("Falha ao buscar a galáxia na AniList:", erro);
  }

  const pilula = "rounded-full px-3.5 py-1.5 text-[13px]";

  return (
    <main className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 py-12 md:px-10">
      <div>
        <Link href="/galaxias" className="text-sm font-bold text-apagado hover:text-neon">
          ← Todas as galáxias
        </Link>
        <h1 className="mt-2 font-display text-5xl tracking-[0.02em] md:text-6xl" style={{ color: g.cor }}>
          {g.nome}
        </h1>
        <p className="mt-2 text-suave">{g.descricao}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TIPOS.map((t) => (
          <Link
            key={t.valor}
            href={urlFiltros(base, filtros, { tipo: t.valor, ordem: "populares" })}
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
      ) : resultado.obras.length === 0 ? (
        <p className="text-suave">Ainda não há obras desse formato nesta galáxia.</p>
      ) : (
        <>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-5">
            {resultado.obras.map((m) => (
              <MediaCard key={m.id} midia={m} />
            ))}
          </div>
          <nav className="flex items-center justify-center gap-3" aria-label="Paginação">
            {filtros.pagina > 1 && (
              <Link
                href={urlFiltros(base, filtros, { pagina: filtros.pagina - 1, ordem: "populares" })}
                className="rounded-xl border border-borda-forte px-5 py-2.5 font-bold hover:border-neon hover:text-neon"
              >
                ← Anterior
              </Link>
            )}
            <span className="text-sm text-apagado">Página {filtros.pagina}</span>
            {resultado.temProxima && (
              <Link
                href={urlFiltros(base, filtros, { pagina: filtros.pagina + 1, ordem: "populares" })}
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
