import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AvisoSemBanco from "@/components/conta/AvisoSemBanco";
import FormCadastro from "@/components/conta/FormCadastro";
import MoldeConta from "@/components/conta/MoldeConta";
import { sessaoAtual } from "@/lib/auth";
import { bancoConfigurado } from "@/lib/db";

export const metadata: Metadata = {
  title: "Criar conta",
  description: "Crie seu jogador no OtakuVerso: escolha universo, raça e classe e comece a organizar suas listas.",
  alternates: { canonical: "/cadastro" },
};

/** Só aceita voltar para páginas do próprio site (evita redirecionar para fora). */
function destinoSeguro(v: string | string[] | undefined) {
  const s = Array.isArray(v) ? v[0] : v;
  return s && s.startsWith("/") && !s.startsWith("//") ? s : "/perfil";
}

// antes: export default async function Page() { if (await sessaoAtual()) redirect("/perfil");
// Desde 04/12/2026 aceita ?voltar= (convite das obras compartilhadas).
export default async function Page(props: PageProps<"/cadastro">) {
  const voltarPara = destinoSeguro((await props.searchParams).voltar);
  if (await sessaoAtual()) redirect(voltarPara);

  return (
    <MoldeConta titulo="Crie sua conta" subtitulo="Grátis. Em dois passos você ganha o seu jogador.">
      {!bancoConfigurado && (
        <div className="mb-5">
          <AvisoSemBanco />
        </div>
      )}
      <FormCadastro bancoPronto={bancoConfigurado} voltarPara={voltarPara} />
    </MoldeConta>
  );
}
