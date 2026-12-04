"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient, mensagemDeErro } from "@/lib/auth-client";
import { Campo, estiloBotao, Mensagem } from "./ui";

// Esqueci minha senha (04/12/2026): pede o e-mail e manda o link para criar uma senha nova.
// A resposta é sempre a mesma, tenha ou não conta com o e-mail (ninguém descobre quem é cadastrado).
export default function FormEsqueciSenha({ bancoPronto }: { bancoPronto: boolean }) {
  const [email, setEmail] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    const { error } = await authClient.requestPasswordReset({ email: email.trim(), redirectTo: "/redefinir-senha" });
    setEnviando(false);
    if (error) {
      setErro(mensagemDeErro(error));
      return;
    }
    setEnviado(true);
  }

  if (enviado) {
    return (
      <div className="flex flex-col gap-4">
        <Mensagem tipo="ok">
          Se existir uma conta com <strong>{email.trim()}</strong>, o link para criar uma senha nova chega em alguns minutos. Ele vale por
          1 hora. Confira também a caixa de spam.
        </Mensagem>
        <Link href="/entrar" className={`${estiloBotao} w-full`}>
          Voltar para Entrar
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4">
      <Campo
        rotulo="E-MAIL DA CONTA"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="voce@email.com"
      />
      {erro && <Mensagem tipo="erro">{erro}</Mensagem>}
      <button type="submit" className={`${estiloBotao} mt-1 w-full`} disabled={enviando || !bancoPronto}>
        {enviando ? "Enviando…" : "Enviar link"}
      </button>
      <p className="text-center text-sm text-suave">
        Lembrou?{" "}
        <Link href="/entrar" className="font-bold text-neon hover:text-neon-claro">
          Entrar
        </Link>
      </p>
    </form>
  );
}
