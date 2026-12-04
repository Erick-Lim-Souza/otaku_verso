"use client";

import { useEffect, useRef } from "react";

// Janela (modal) animada usada por "Instale o app", "Bem-vindo de volta" e "Volte logo" (04/12/2026).
// Usa o <dialog> do navegador: fecha com Esc e com clique fora, prende o foco e escurece o fundo.
export default function Janela({
  aberta,
  aoFechar,
  rotulo,
  children,
}: {
  aberta: boolean;
  aoFechar: () => void;
  /** id do título da janela (para leitores de tela) */
  rotulo: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aberta && !d.open) d.showModal();
    if (!aberta && d.open) d.close();
  }, [aberta]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={rotulo}
      onCancel={(e) => {
        e.preventDefault();
        aoFechar();
      }}
      onClick={(e) => e.target === e.currentTarget && aoFechar()}
      className="janela-animada m-auto w-[min(92vw,440px)] overflow-visible rounded-3xl border border-borda-forte bg-painel p-0 text-texto shadow-[0_0_60px_rgba(0,255,136,0.15)] backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >
      {aberta && (
        <div className="relative flex flex-col items-center gap-4 px-6 pb-7 pt-8 text-center">
          <button
            type="button"
            onClick={aoFechar}
            aria-label="Fechar"
            className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-borda text-suave transition hover:border-neon hover:text-neon"
          >
            ✕
          </button>
          {children}
        </div>
      )}
    </dialog>
  );
}
