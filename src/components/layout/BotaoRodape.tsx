"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";

// Botão da faixa do rodapé (08/12/2026): quem já entrou vê "Explorar catálogo"; visitante vê "Criar conta grátis".
// Antes ficava fixo no Footer: <Link href="/cadastro" ...>Criar conta grátis</Link>
const estilo =
  "inline-flex h-12 items-center rounded-xl border-2 border-neon px-6 text-[15px] font-extrabold text-neon transition hover:bg-neon hover:text-neon-escuro";

export default function BotaoRodape() {
  const { data: sessao } = authClient.useSession();
  return sessao ? (
    <Link href="/explorar" className={estilo}>
      Explorar catálogo
    </Link>
  ) : (
    <Link href="/cadastro" className={estilo}>
      Criar conta grátis
    </Link>
  );
}
