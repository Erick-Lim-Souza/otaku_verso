import type { Metadata } from "next";
import Catalogo from "@/components/catalogo/Catalogo";
import { GENEROS } from "@/lib/apis/anilist";
import { buscarCatalogo, lerFiltros, ORDENS, TIPOS, type ResultadoCatalogo } from "@/lib/apis/anilist-catalogo";

// export const metadata: Metadata = { title: "Explorar · OtakuVerso" }; // antes do template de título (layout.tsx)
export const metadata: Metadata = {
  title: "Explorar",
  description: "Explore o catálogo de animes, mangás e light novels por gênero, formato, temporada e popularidade.",
  alternates: { canonical: "/explorar" },
};

export default async function Page(props: PageProps<"/explorar">) {
  const filtros = lerFiltros(await props.searchParams, "anime");

  let resultado: ResultadoCatalogo | null = null;
  try {
    resultado = await buscarCatalogo(filtros);
  } catch (erro) {
    console.error("Falha ao buscar o catálogo na AniList:", erro);
  }

  const tipo = TIPOS.find((t) => t.valor === filtros.tipo)?.rotulo ?? "Obras";
  const partes = [
    ORDENS.find((o) => o.valor === filtros.ordem)?.rotulo,
    filtros.genero ? GENEROS[filtros.genero] : null,
    resultado?.temporadaNome ?? null,
  ].filter(Boolean);

  return (
    <Catalogo
      base="/explorar"
      titulo={tipo}
      subtitulo={partes.join(" · ")}
      filtros={filtros}
      resultado={resultado}
    />
  );
}
