import { metadadosObra, PaginaObra } from "@/lib/pagina-obra";

export async function generateMetadata(props: PageProps<"/manga/[id]">) {
  const { id } = await props.params;
  return metadadosObra(id, "MANGA");
}

export default async function Page(props: PageProps<"/manga/[id]">) {
  const { id } = await props.params;
  return <PaginaObra id={id} tipo="MANGA" />;
}
