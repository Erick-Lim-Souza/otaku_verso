import type { Metadata } from "next";
import Catalogo from "@/components/catalogo/Catalogo";
import { buscarCatalogo, lerFiltros, type ResultadoCatalogo } from "@/lib/apis/anilist-catalogo";
import { verAdultoNaSessao } from "@/lib/conteudo-adulto";

// export const metadata: Metadata = { title: "Busca · OtakuVerso" }; // antes do template de título (layout.tsx)
export const metadata: Metadata = {
  title: "Busca",
  description: "Busque animes, mangás e light novels pelo nome.",
  alternates: { canonical: "/busca" },
  robots: { index: false, follow: true }, // resultado de busca não deve ir para o Google
};

export default async function Page(props: PageProps<"/busca">) {
  const verAdulto = await verAdultoNaSessao(); // 08/12/2026: +18 só para quem pode ver
  const filtros = lerFiltros(await props.searchParams, null, verAdulto);

  if (!filtros.q) {
    return (
      <main className="mx-auto max-w-[1440px] px-5 py-24 text-center md:px-10">
        <h1 className="font-display text-5xl">Buscar obras</h1>
        {/* antes: "...na caixa de busca do topo." — no celular a caixa do topo fica escondida,
            então a página ganhou a própria caixa (botão "Buscar" da barra de baixo, 04/12/2026) */}
        <p className="mt-3 text-suave">Digite o nome de um anime, mangá ou light novel.</p>
        <form action="/busca" method="get" role="search" className="mx-auto mt-8 flex max-w-[520px] gap-2">
          <label htmlFor="busca-pagina" className="sr-only">
            Buscar obras
          </label>
          <input
            id="busca-pagina"
            name="q"
            type="search"
            required
            maxLength={100}
            enterKeyHint="search"
            placeholder="Buscar anime, mangá, novel…"
            className="h-12 min-w-0 flex-1 rounded-xl border border-borda bg-painel px-4 text-base text-texto outline-none placeholder:text-apagado focus:border-neon"
          />
          <button type="submit" className="h-12 shrink-0 rounded-xl bg-neon px-5 font-extrabold text-neon-escuro transition active:scale-95">
            Buscar
          </button>
        </form>
      </main>
    );
  }

  let resultado: ResultadoCatalogo | null = null;
  try {
    resultado = await buscarCatalogo(filtros, {}, verAdulto);
  } catch (erro) {
    console.error("Falha ao buscar na AniList:", erro);
  }

  return (
    <Catalogo
      base="/busca"
      titulo={`Resultados para "${filtros.q}"`}
      subtitulo="Os resultados mais parecidos com o que você digitou aparecem primeiro."
      filtros={filtros}
      resultado={resultado}
      verAdulto={verAdulto}
    />
  );
}
