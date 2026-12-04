"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, mensagemDeErro } from "@/lib/auth-client";
import { Campo, estiloBotao, Mensagem } from "./ui";

// Criar senha nova (04/12/2026): abre pelo link do e-mail, que traz ?token=...
export default function FormRedefinirSenha({ token }: { token: string }) {
  const router = useRouter();
  const [senha, setSenha] = useState("");
  const [senha2, setSenha2] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [pronto, setPronto] = useState(false);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    if (senha !== senha2) {
      setErro("As duas senhas não são iguais.");
      return;
    }
    setEnviando(true);
    const { error } = await authClient.resetPassword({ newPassword: senha, token });
    setEnviando(false);
    if (error) {
      setErro(error.code === "INVALID_TOKEN" ? "Este link expirou ou já foi usado. Peça um novo." : mensagemDeErro(error));
      return;
    }
    setPronto(true);
    setTimeout(() => router.push("/entrar"), 2500);
  }

  if (pronto) {
    return <Mensagem tipo="ok">Senha nova salva! Levando você para Entrar…</Mensagem>;
  }

  return (
    <form onSubmit={salvar} className="flex flex-col gap-4">
      <Campo
        rotulo="NOVA SENHA"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        maxLength={128}
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
        ajuda="Pelo menos 8 caracteres."
      />
      <Campo rotulo="REPITA A NOVA SENHA" type="password" autoComplete="new-password" required value={senha2} onChange={(e) => setSenha2(e.target.value)} />
      {erro && <Mensagem tipo="erro">{erro}</Mensagem>}
      {erro?.includes("expirou") && (
        <Link href="/esqueci-senha" className="text-center text-sm font-bold text-neon hover:text-neon-claro">
          Pedir um link novo
        </Link>
      )}
      <button type="submit" className={`${estiloBotao} mt-1 w-full`} disabled={enviando}>
        {enviando ? "Salvando…" : "Salvar senha nova"}
      </button>
    </form>
  );
}
