import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AvisoSemBanco from "@/components/conta/AvisoSemBanco";
import FormEntrar from "@/components/conta/FormEntrar";
import MoldeConta from "@/components/conta/MoldeConta";
import { sessaoAtual } from "@/lib/auth";
import { bancoConfigurado } from "@/lib/db";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Entre na sua conta do OtakuVerso para organizar suas listas de animes, mangás e light novels.",
  alternates: { canonical: "/entrar" },
  robots: { index: false, follow: true },
};

/** Só aceita voltar para páginas do próprio site (evita redirecionar para fora). */
function destinoSeguro(v: string | string[] | undefined) {
  const s = Array.isArray(v) ? v[0] : v;
  return s && s.startsWith("/") && !s.startsWith("//") ? s : "/perfil";
}

export default async function Page(props: PageProps<"/entrar">) {
  const voltarPara = destinoSeguro((await props.searchParams).voltar);
  if (await sessaoAtual()) redirect(voltarPara);

  return (
    <MoldeConta titulo="Bem-vindo de volta" subtitulo="Entre para continuar a sua jornada otaku.">
      {!bancoConfigurado && (
        <div className="mb-5">
          <AvisoSemBanco />
        </div>
      )}
      <FormEntrar bancoPronto={bancoConfigurado} voltarPara={voltarPara} />
    </MoldeConta>
  );
}
