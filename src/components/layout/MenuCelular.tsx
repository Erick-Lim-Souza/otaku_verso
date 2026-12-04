"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { MENU_PRINCIPAL } from "./navegacao";
import { Planeta } from "./Logo";
import InstalarApp from "@/components/pwa/InstalarApp";

const formatos = [
  { href: "/explorar?tipo=anime", rotulo: "Animes" },
  { href: "/explorar?tipo=manga", rotulo: "Mangás" },
  { href: "/explorar?tipo=novel", rotulo: "Light Novels" },
];

// Menu do celular (04/12/2026): botão ☰ no cabeçalho que abre uma gaveta lateral com a busca,
// os formatos, o menu principal e o "Instalar app". No computador (md para cima) não aparece.
export default function MenuCelular() {
  const [aberto, setAberto] = useState(false);
  const fechar = () => setAberto(false);

  useEffect(() => {
    if (!aberto) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("keydown", esc);
    // Trava a rolagem da página por trás da gaveta
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = antes;
    };
  }, [aberto]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setAberto(true)}
        aria-label="Abrir menu"
        aria-expanded={aberto}
        aria-controls="menu-celular"
        className="grid h-10 w-10 place-items-center rounded-xl border border-borda text-texto transition active:scale-95"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>

      {/* Portal: o cabeçalho usa backdrop-blur, que prenderia um "fixed" dentro dele */}
      {aberto &&
        createPortal(
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu" id="menu-celular">
          <button type="button" aria-label="Fechar menu" onClick={fechar} className="anim-aparecer absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <nav
            aria-label="Menu do celular"
            className="anim-gaveta absolute inset-y-0 right-0 flex w-[86%] max-w-[340px] flex-col gap-5 overflow-y-auto border-l border-borda bg-fundo px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-[calc(1rem+env(safe-area-inset-top))]"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-display text-2xl tracking-[0.06em]">
                <Planeta tamanho={30} />
                <span className="text-neon">MENU</span>
              </span>
              <button
                type="button"
                onClick={fechar}
                aria-label="Fechar menu"
                className="grid h-10 w-10 place-items-center rounded-xl border border-borda text-texto transition active:scale-95"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <form action="/busca" method="get" role="search" onSubmit={fechar}>
              <label htmlFor="busca-celular" className="sr-only">
                Buscar obras
              </label>
              <div className="flex h-11 items-center gap-2 rounded-[10px] border border-borda bg-painel px-3">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7F968A" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
                <input
                  id="busca-celular"
                  name="q"
                  type="search"
                  required
                  maxLength={100}
                  enterKeyHint="search"
                  placeholder="Buscar anime, mangá, novel…"
                  className="min-w-0 flex-1 bg-transparent text-base text-texto outline-none placeholder:text-apagado"
                />
              </div>
            </form>

            <div>
              <p className="mb-2 text-xs font-extrabold tracking-[0.12em] text-neon">FORMATOS</p>
              <div className="grid grid-cols-3 gap-2">
                {formatos.map((f) => (
                  <Link
                    key={f.href}
                    href={f.href}
                    onClick={fechar}
                    className="rounded-lg border border-borda bg-painel px-2 py-2.5 text-center text-[13px] font-bold text-texto-2 active:border-neon"
                  >
                    {f.rotulo}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1 text-xs font-extrabold tracking-[0.12em] text-neon">NAVEGAR</p>
              <ul className="flex flex-col">
                {MENU_PRINCIPAL.map((m) => (
                  <li key={m.label}>
                    <Link
                      href={m.href}
                      onClick={fechar}
                      className="flex items-center justify-between border-b border-borda py-3 text-[15px] font-semibold text-texto active:text-neon"
                    >
                      {m.label}
                      <span aria-hidden="true" className="text-apagado">
                        ›
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <InstalarApp aoInstalar={fechar} />

            <div className="mt-auto flex flex-wrap gap-x-4 gap-y-2 text-xs text-apagado">
              <Link href="/sobre" onClick={fechar} className="hover:text-neon">
                Sobre
              </Link>
              <Link href="/termos" onClick={fechar} className="hover:text-neon">
                Termos
              </Link>
              <Link href="/privacidade" onClick={fechar} className="hover:text-neon">
                Privacidade
              </Link>
            </div>
          </nav>
        </div>,
          document.body,
        )}
    </div>
  );
}
