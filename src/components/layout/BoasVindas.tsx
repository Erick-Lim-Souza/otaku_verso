"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
// import { PlanetaAnimado } from "@/components/ui/CarregandoPlaneta"; // antes de 06/12/2026
import LogoOrbita from "@/components/sobre/LogoOrbita";

// Janela de boas-vindas (04/12/2026): aparece só na primeira visita. Depois de fechada,
// fica guardado no navegador (localStorage) e não volta. Trocar VERSAO mostra de novo a todos.
// O aviso de cookies espera esta janela fechar (evento BOAS_VINDAS_FECHADA).
const CHAVE = "otakuverso:boas-vindas";
const VERSAO = "1";
export const BOAS_VINDAS_FECHADA = "otakuverso:boas-vindas-fechada";

/** true quando a janela de boas-vindas já foi vista (ou não deve aparecer). */
export function boasVindasVista() {
  try {
    if (/bot|crawl|spider|slurp|lighthouse/i.test(navigator.userAgent)) return true; // robôs de busca não veem
    return localStorage.getItem(CHAVE) === VERSAO;
  } catch {
    return true;
  }
}

function assinar(aviso: () => void) {
  window.addEventListener(BOAS_VINDAS_FECHADA, aviso);
  return () => window.removeEventListener(BOAS_VINDAS_FECHADA, aviso);
}

export default function BoasVindas() {
  const vista = useSyncExternalStore(assinar, boasVindasVista, () => true);
  const { data: sessao } = authClient.useSession();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !vista && !d.open) d.showModal();
  }, [vista]);

  if (vista) return null;

  function fechar() {
    try {
      localStorage.setItem(CHAVE, VERSAO);
    } catch {
      /* sem localStorage: a janela some só nesta visita */
    }
    ref.current?.close();
    window.dispatchEvent(new Event(BOAS_VINDAS_FECHADA));
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="boas-vindas-titulo"
      onCancel={(e) => {
        e.preventDefault();
        fechar();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) fechar(); // clique fora da caixa
      }}
      className="modal-aviso m-auto w-[min(560px,calc(100%-2rem))] rounded-3xl border border-borda-forte bg-painel p-0 text-texto shadow-[0_0_60px_rgba(0,255,136,0.15)] backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >
      <div className="relative flex flex-col items-center gap-4 px-6 pb-7 pt-8 text-center md:px-10">
        <button
          type="button"
          onClick={fechar}
          aria-label="Fechar"
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-borda text-suave transition hover:border-neon hover:text-neon"
        >
          ✕
        </button>

        {/* Antes de 06/12/2026: halo tracejado girando + <PlanetaAnimado tamanho={130} fundo="#111a15" /> */}
        <div className="relative -my-4 grid place-items-center">
          <LogoOrbita tamanho={210} fundo="#111a15" decorativa />
        </div>

        <div>
          <h2 id="boas-vindas-titulo" className="font-display text-[40px] leading-none tracking-[0.04em] md:text-5xl">
            BEM-VINDO AO <span className="text-neon">OTAKUVERSO</span>
          </h2>
          <p className="mt-2 text-[15px] font-bold text-neon">A maior plataforma otaku. Feita no Brasil para toda a Galáxia.</p>
        </div>

        <p className="text-sm leading-relaxed text-texto-2">
          Aqui você encontra animes, mangás e light novels num só lugar: lançamentos, rankings, personagens, notícias e a
          sua própria lista, com XP para subir de nível.
        </p>

        <p className="rounded-2xl border border-borda bg-fundo-escuro/70 p-4 text-left text-[13px] leading-relaxed text-suave">
          🪐 <strong className="text-texto">Importante:</strong> o OtakuVerso não hospeda nenhuma obra. Todas as
          informações foram encontradas pelo universo e compiladas aqui para você. Para assistir ou ler, use os sites
          oficiais e parceiros indicados em cada obra.
        </p>

        <div className="mt-1 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={fechar}
            autoFocus
            className="inline-flex h-12 items-center rounded-xl bg-neon px-6 text-[15px] font-extrabold text-neon-escuro shadow-[0_0_24px_rgba(0,255,136,0.35)] transition hover:scale-[1.03] hover:bg-neon-claro active:scale-[0.97]"
          >
            Começar a explorar
          </button>
          {!sessao && (
            <Link
              href="/cadastro"
              onClick={fechar}
              className="inline-flex h-12 items-center rounded-xl border border-borda-forte px-6 text-[15px] font-bold text-texto transition hover:scale-[1.03] hover:border-neon hover:text-neon active:scale-[0.97]"
            >
              Criar meu jogador
            </Link>
          )}
        </div>
      </div>
    </dialog>
  );
}
