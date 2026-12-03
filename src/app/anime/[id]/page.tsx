import { metadadosObra, PaginaObra } from "@/lib/pagina-obra";

export async function generateMetadata(props: PageProps<"/anime/[id]">) {
  const { id } = await props.params;
  return metadadosObra(id, "ANIME");
}

export default async function Page(props: PageProps<"/anime/[id]">) {
  const { id } = await props.params;
  return <PaginaObra id={id} tipo="ANIME" />;
}
