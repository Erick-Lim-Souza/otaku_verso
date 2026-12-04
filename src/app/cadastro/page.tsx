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

export default async function Page() {
  if (await sessaoAtual()) redirect("/perfil");

  return (
    <MoldeConta titulo="Crie sua conta" subtitulo="Grátis. Em dois passos você ganha o seu jogador.">
      {!bancoConfigurado && (
        <div className="mb-5">
          <AvisoSemBanco />
        </div>
      )}
      <FormCadastro bancoPronto={bancoConfigurado} />
    </MoldeConta>
  );
}
