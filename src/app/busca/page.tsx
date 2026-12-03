import type { Metadata } from "next";
import Catalogo from "@/components/catalogo/Catalogo";
import { buscarCatalogo, lerFiltros, type ResultadoCatalogo } from "@/lib/apis/anilist-catalogo";

// export const metadata: Metadata = { title: "Busca · OtakuVerso" }; // antes do template de título (layout.tsx)
export const metadata: Metadata = {
  title: "Busca",
  description: "Busque animes, mangás e light novels pelo nome.",
  alternates: { canonical: "/busca" },
  robots: { index: false, follow: true }, // resultado de busca não deve ir para o Google
};

export default async function Page(props: PageProps<"/busca">) {
  const filtros = lerFiltros(await props.searchParams, null);

  if (!filtros.q) {
    return (
      <main className="mx-auto max-w-[1440px] px-5 py-24 text-center md:px-10">
        <h1 className="font-display text-5xl">Buscar obras</h1>
        <p className="mt-3 text-suave">Digite o nome de um anime, mangá ou light novel na caixa de busca do topo.</p>
      </main>
    );
  }

  let resultado: ResultadoCatalogo | null = null;
  try {
    resultado = await buscarCatalogo(filtros);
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
    />
  );
}
