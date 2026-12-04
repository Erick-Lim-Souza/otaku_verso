"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, mensagemDeErro } from "@/lib/auth-client";
// import { Campo, estiloBotao, Mensagem } from "./ui"; // antes da janela de avisos
import { Campo, estiloBotao } from "./ui";
import { CarregandoTela } from "@/components/ui/CarregandoPlaneta";
import ModalAviso from "@/components/ui/ModalAviso";
import { RECEM_ENTROU } from "@/lib/janelas";

export default function FormEntrar({ bancoPronto, voltarPara }: { bancoPronto: boolean; voltarPara: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    const { error } = await authClient.signIn.email({ email: email.trim(), password: senha });
    setEnviando(false);
    if (error) {
      setErro(mensagemDeErro(error));
      return;
    }
    // Marca para a janela "Bem-vindo de volta" aparecer na próxima tela (04/12/2026)
    try {
      sessionStorage.setItem(RECEM_ENTROU, "1");
    } catch {
      /* sem sessionStorage: entra sem a janela */
    }
    router.push(voltarPara);
    router.refresh();
  }

  return (
    <form onSubmit={entrar} className="flex flex-col gap-4">
      <Campo
        rotulo="E-MAIL"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="voce@email.com"
      />
      <Campo
        rotulo="SENHA"
        type="password"
        autoComplete="current-password"
        required
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
      />
      {/* Esqueci minha senha (04/12/2026) */}
      <Link href="/esqueci-senha" className="-mt-2 self-end text-xs font-bold text-suave hover:text-neon">
        Esqueci minha senha
      </Link>
      {/* Antes: {erro && <Mensagem tipo="erro">{erro}</Mensagem>} */}
      <ModalAviso aviso={erro ? { tipo: "erro", titulo: "Não foi possível entrar", mensagem: erro } : null} aoFechar={() => setErro(null)} />
      {enviando && <CarregandoTela texto="Entrando…" />}
      <button type="submit" className={`${estiloBotao} mt-1 w-full`} disabled={enviando || !bancoPronto}>
        {enviando ? "Entrando…" : "Entrar"}
      </button>
      <p className="text-center text-sm text-suave">
        Ainda não tem conta?{" "}
        {/* antes: href="/cadastro" (desde 04/12/2026 leva junto a página de volta) */}
        <Link
          href={voltarPara === "/perfil" ? "/cadastro" : `/cadastro?voltar=${encodeURIComponent(voltarPara)}`}
          className="font-bold text-neon hover:text-neon-claro"
        >
          Crie seu jogador
        </Link>
      </p>
    </form>
  );
}
