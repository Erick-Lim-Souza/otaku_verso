"use client";

import { useState } from "react";

// Copia o link completo do perfil público (04/12/2026). No celular, abre o "Compartilhar" do aparelho.
// Desde as janelas animadas, vai junto uma mensagem convidando a pessoa a ver o perfil (mensagemConvite).
export default function BotaoCopiarLink({ caminho, mensagem }: { caminho: string; mensagem?: string }) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    const url = new URL(caminho, window.location.origin).toString();
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        // O próprio aparelho junta o texto e o link
        await navigator.share({ title: "Meu perfil no OtakuVerso", text: mensagem, url });
        return;
      }
      await navigator.clipboard.writeText(mensagem ? `${mensagem} ${url}` : url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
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
      {/* antes: "Copiar link do meu perfil" / "Link copiado!" */}
      {copiado ? "Convite copiado! Cole onde quiser" : "Compartilhar meu perfil"}
    </button>
  );
}
