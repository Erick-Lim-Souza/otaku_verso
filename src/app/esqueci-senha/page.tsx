import type { Metadata } from "next";
import AvisoSemBanco from "@/components/conta/AvisoSemBanco";
import FormEsqueciSenha from "@/components/conta/FormEsqueciSenha";
import MoldeConta from "@/components/conta/MoldeConta";
import { bancoConfigurado } from "@/lib/db";

export const metadata: Metadata = {
  title: "Esqueci minha senha",
  alternates: { canonical: "/esqueci-senha" },
  robots: { index: false, follow: true },
};

// Esqueci minha senha (04/12/2026)
export default function Page() {
  return (
    <MoldeConta titulo="Esqueceu a senha?" subtitulo="Digite o e-mail da sua conta. Enviamos um link para você criar uma senha nova.">
      {!bancoConfigurado && (
        <div className="mb-5">
          <AvisoSemBanco />
        </div>
      )}
      <FormEsqueciSenha bancoPronto={bancoConfigurado} />
    </MoldeConta>
  );
}
