import { metadadosObra, PaginaObra } from "@/lib/pagina-obra";

// Na AniList, light novels são do tipo MANGA com formato NOVEL.
export async function generateMetadata(props: PageProps<"/novel/[id]">) {
  const { id } = await props.params;
  return metadadosObra(id, "MANGA");
}

export default async function Page(props: PageProps<"/novel/[id]">) {
  const { id } = await props.params;
  return <PaginaObra id={id} tipo="MANGA" />;
}
