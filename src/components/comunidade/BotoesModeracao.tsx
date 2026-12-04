"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { moderarComentario } from "@/app/acoes/comentarios";

// Botões Remover / Restaurar da página /moderacao (04/12/2026).
export default function BotoesModeracao({ id }: { id: string }) {
  const router = useRouter();
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, iniciar] = useTransition();

  function fazer(acao: "remover" | "restaurar") {
    setErro(null);
    iniciar(async () => {
      const r = await moderarComentario(id, acao).catch(() => ({ ok: false as const, erro: "Não deu certo agora." }));
      if (!r.ok) return setErro(r.erro);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={ocupado}
        onClick={() => fazer("remover")}
        className="rounded-lg bg-red-500/80 px-4 py-2 text-sm font-extrabold text-white transition hover:bg-red-500 disabled:opacity-60"
      >
        Remover
      </button>
      <button
        type="button"
        disabled={ocupado}
        onClick={() => fazer("restaurar")}
        className="rounded-lg border border-borda-forte px-4 py-2 text-sm font-bold text-texto transition hover:border-neon hover:text-neon disabled:opacity-60"
      >
        Restaurar
      </button>
      {erro && <span className="text-sm font-bold text-red-300">{erro}</span>}
    </div>
  );
}
