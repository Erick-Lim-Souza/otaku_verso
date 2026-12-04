import type { Metadata } from "next";
import Link from "next/link";
import FormRedefinirSenha from "@/components/conta/FormRedefinirSenha";
import MoldeConta from "@/components/conta/MoldeConta";
import { Mensagem } from "@/components/conta/ui";

export const metadata: Metadata = { title: "Criar nova senha", robots: { index: false, follow: false } };

// Criar senha nova pelo link do e-mail (04/12/2026). O Better Auth confere o link e manda para
// cá com ?token=...; se o link expirou ou é inválido, manda com ?error=INVALID_TOKEN.
export default async function Page(props: PageProps<"/redefinir-senha">) {
  const sp = await props.searchParams;
  const token = typeof sp.token === "string" ? sp.token : null;

  return (
    <MoldeConta titulo="Criar nova senha" subtitulo="Escolha uma senha nova para a sua conta.">
      {token && !sp.error ? (
        <FormRedefinirSenha token={token} />
      ) : (
        <div className="flex flex-col gap-4">
          <Mensagem tipo="erro">Este link expirou, já foi usado ou está incompleto. Peça um novo.</Mensagem>
          <Link href="/esqueci-senha" className="text-center text-sm font-bold text-neon hover:text-neon-claro">
            Pedir um link novo
          </Link>
        </div>
      )}
    </MoldeConta>
  );
}
