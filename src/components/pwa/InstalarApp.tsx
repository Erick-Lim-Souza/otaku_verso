"use client";

import { useState, useSyncExternalStore } from "react";
import { abertoComoApp, assinarInstalacao, ehIphone, instalarApp, podeInstalarDireto } from "@/lib/pwa";

type Estado = "app" | "direto" | "iphone" | "manual";

function lerEstado(): Estado {
  if (abertoComoApp()) return "app";
  if (podeInstalarDireto()) return "direto";
  if (ehIphone()) return "iphone";
  return "manual";
}

// Botão "Instalar app" do menu do celular (04/12/2026).
// Android/Chrome: abre o instalador do navegador. iPhone: mostra o passo a passo do Safari.
// Já instalado (aberto como app): não aparece.
export default function InstalarApp({ aoInstalar }: { aoInstalar?: () => void }) {
  const estado = useSyncExternalStore(assinarInstalacao, lerEstado, () => "app" as Estado);
  const [ajuda, setAjuda] = useState(false);

  if (estado === "app") return null;

  async function tocar() {
    if (estado === "direto") {
      if (await instalarApp()) aoInstalar?.();
      return;
    }
    setAjuda((v) => !v);
  }

  return (
    <div className="rounded-xl border border-neon/40 bg-neon/5 p-3">
      <button
        type="button"
        onClick={tocar}
        aria-expanded={estado === "direto" ? undefined : ajuda}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-neon px-4 py-2.5 text-[15px] font-extrabold text-neon-escuro transition active:scale-[0.97]"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
        </svg>
        Instalar app
      </button>
      {ajuda && estado === "iphone" && (
        <p className="mt-3 text-sm leading-relaxed text-texto-2">
          No Safari, toque em <strong className="text-texto">Compartilhar</strong> (o quadrado com a seta para cima) e depois em{" "}
          <strong className="text-texto">Adicionar à Tela de Início</strong>.
        </p>
      )}
      {ajuda && estado === "manual" && (
        <p className="mt-3 text-sm leading-relaxed text-texto-2">
          Abra o menu do navegador (⋮) e toque em <strong className="text-texto">Instalar app</strong> ou{" "}
          <strong className="text-texto">Adicionar à tela inicial</strong>.
        </p>
      )}
    </div>
  );
}
