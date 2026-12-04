"use client";

import { useState } from "react";

// Copia o link completo do perfil público (04/12/2026). No celular, abre o "Compartilhar" do aparelho.
export default function BotaoCopiarLink({ caminho }: { caminho: string }) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    const url = new URL(caminho, window.location.origin).toString();
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title: "Meu perfil no OtakuVerso", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* a pessoa cancelou o compartilhar, ou o navegador bloqueou a cópia */
    }
  }

  return (
    <button
      type="button"
      onClick={copiar}
      className="inline-flex h-11 items-center justify-center rounded-xl bg-neon px-6 text-[15px] font-extrabold text-neon-escuro transition hover:bg-neon-claro active:scale-[0.97]"
    >
      {copiado ? "Link copiado!" : "Copiar link do meu perfil"}
    </button>
  );
}
