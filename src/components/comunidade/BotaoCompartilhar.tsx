"use client";

import { useState } from "react";

// Botão Compartilhar das obras e personagens (04/12/2026). No celular abre o "Compartilhar" do aparelho
// (WhatsApp, Instagram...); no computador copia a mensagem com o link.
export default function BotaoCompartilhar({
  caminho,
  titulo,
  mensagem,
  className = "",
}: {
  caminho: string;
  titulo: string;
  mensagem: string;
  className?: string;
}) {
  const [copiado, setCopiado] = useState(false);

  async function compartilhar() {
    const url = new URL(caminho, window.location.origin).toString();
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title: titulo, text: mensagem, url });
        return;
      }
      await navigator.clipboard.writeText(`${mensagem} ${url}`);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      /* a pessoa cancelou o compartilhar, ou o navegador bloqueou a cópia */
    }
  }

  return (
    <button
      type="button"
      onClick={compartilhar}
      className={`inline-flex h-12 w-fit items-center gap-2 rounded-xl border-2 border-borda-forte px-[18px] text-[15px] font-extrabold text-texto transition hover:scale-[1.03] hover:border-neon hover:text-neon active:scale-[0.97] ${className}`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
      </svg>
      <span aria-live="polite">{copiado ? "Link copiado!" : "Compartilhar"}</span>
    </button>
  );
}
