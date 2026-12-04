"use client";

import { useEffect, useRef } from "react";

// Janela de avisos com a logo: sucesso (planeta verde), erro (anel vermelho) e confirmação.
// Usa o <dialog> do navegador: fecha com Esc, prende o foco dentro e escurece o fundo.

export type TipoAviso = "sucesso" | "erro" | "confirmar";

export type Aviso = {
  tipo: TipoAviso;
  titulo: string;
  mensagem?: string;
  textoConfirmar?: string;
  /** Só para "confirmar": o que fazer ao clicar em Confirmar. */
  aoConfirmar?: () => void;
};

function PlanetaAviso({ tipo }: { tipo: TipoAviso }) {
  const anel = tipo === "erro" ? "#ff5c5c" : "#00ff88";
  const planeta = tipo === "erro" ? "#ff8a8a" : tipo === "confirmar" ? "#ffd166" : "#00ff88";
  return (
    <svg width="72" height="72" viewBox="-34 -34 68 68" aria-hidden="true" className="planeta-pulso">
      <g transform="rotate(-20)">
        <path d="M-28 0 A28 9 0 0 1 28 0" fill="none" stroke={anel} strokeWidth="3" opacity="0.55" />
        <circle r="17" fill={planeta} />
        <path d="M-28 0 A28 9 0 0 0 28 0" fill="none" stroke="#111a15" strokeWidth="8" />
        <path d="M-28 0 A28 9 0 0 0 28 0" fill="none" stroke={anel} strokeWidth="3" />
      </g>
    </svg>
  );
}

export default function ModalAviso({ aviso, aoFechar }: { aviso: Aviso | null; aoFechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aviso && !d.open) d.showModal();
    if (!aviso && d.open) d.close();
  }, [aviso]);

  return (
    <dialog
      ref={ref}
      onClose={aoFechar}
      onClick={(e) => e.target === ref.current && aoFechar()} // clique fora fecha
      className="modal-aviso m-auto w-[min(92vw,420px)] rounded-[20px] border border-borda bg-painel p-0 text-texto shadow-[0_24px_80px_rgba(0,0,0,0.6)] backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      {aviso && (
        <div className="relative flex flex-col items-center gap-3 px-7 pb-7 pt-8 text-center">
          <button
            type="button"
            onClick={aoFechar}
            aria-label="Fechar"
            className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full text-xl text-suave hover:bg-white/5 hover:text-neon"
          >
            ×
          </button>
          <PlanetaAviso tipo={aviso.tipo} />
          <h2 className={`font-display text-[34px] leading-none tracking-[0.04em] ${aviso.tipo === "erro" ? "text-red-300" : ""}`}>
            {aviso.titulo}
          </h2>
          {aviso.mensagem && <p className="text-sm leading-relaxed text-suave">{aviso.mensagem}</p>}
          <div className="mt-3 flex w-full gap-3">
            {aviso.tipo === "confirmar" ? (
              <>
                <button
                  type="button"
                  onClick={aoFechar}
                  className="h-11 flex-1 rounded-xl border border-borda-forte font-bold transition hover:border-neon hover:text-neon active:scale-[0.97]"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    aviso.aoConfirmar?.();
                    aoFechar();
                  }}
                  className="h-11 flex-1 rounded-xl bg-red-500 font-extrabold text-white transition hover:bg-red-400 active:scale-[0.97]"
                >
                  {aviso.textoConfirmar ?? "Confirmar"}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={aoFechar}
                autoFocus
                className="h-11 flex-1 rounded-xl bg-neon font-extrabold text-neon-escuro transition hover:bg-neon-claro active:scale-[0.97]"
              >
                {aviso.tipo === "erro" ? "Entendi" : "Continuar"}
              </button>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
