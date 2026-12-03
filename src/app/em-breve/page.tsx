import type { Metadata } from "next";
import Catalogo from "@/components/catalogo/Catalogo";
import { GENEROS } from "@/lib/apis/anilist";
import { buscarCatalogo, lerFiltros, TIPOS, type ResultadoCatalogo } from "@/lib/apis/anilist-catalogo";

// export const metadata: Metadata = { title: "Em breve · OtakuVerso" }; // antes do template de título (layout.tsx)
export const metadata: Metadata = {
  title: "Em breve",
  description: "Animes, mangás e light novels que ainda vão estrear. Veja o que vem por aí e prepare a sua lista.",
  alternates: { canonical: "/em-breve" },
};

// Obras anunciadas e ainda não lançadas, das mais aguardadas para as menos.
export default async function Page(props: PageProps<"/em-breve">) {
  const filtros = { ...lerFiltros(await props.searchParams, "anime"), ordem: "populares" as const, temporada: false };

  let resultado: ResultadoCatalogo | null = null;
  try {
    resultado = await buscarCatalogo(filtros, { status: "NOT_YET_RELEASED" });
  } catch (erro) {
    console.error("Falha ao buscar lançamentos na AniList:", erro);
  }

  const tipo = TIPOS.find((t) => t.valor === filtros.tipo)?.rotulo ?? "Obras";
  return (
    <Catalogo
      base="/em-breve"
      titulo="Em breve"
      subtitulo={[`${tipo} anunciados, dos mais aguardados para os menos`, filtros.genero ? GENEROS[filtros.genero] : null]
        .filter(Boolean)
        .join(" · ")}
      filtros={filtros}
      resultado={resultado}
    />
  );
}
