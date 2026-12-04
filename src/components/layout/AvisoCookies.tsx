"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Planeta } from "./Logo";
import { BOAS_VINDAS_FECHADA, boasVindasVista } from "./BoasVindas";

// Aviso de cookies (04/12/2026). É só informativo: o OtakuVerso usa apenas o cookie
// essencial do login, que não precisa de consentimento. Por isso há só o botão "Entendi".
// A escolha fica guardada no navegador (localStorage), não em cookie.
const CHAVE = "otakuverso:aviso-cookies";
const VERSAO = "1"; // trocar o número faz o aviso aparecer de novo para todos

const ouvintes = new Set<() => void>();
// Antes da janela de boas-vindas:
// function assinar(aviso: () => void) {
//   ouvintes.add(aviso);
//   return () => ouvintes.delete(aviso);
// }
// Agora também escuta o fechamento da janela de boas-vindas (o aviso só aparece depois dela).
function assinar(aviso: () => void) {
  ouvintes.add(aviso);
  window.addEventListener(BOAS_VINDAS_FECHADA, aviso);
  return () => {
    ouvintes.delete(aviso);
    window.removeEventListener(BOAS_VINDAS_FECHADA, aviso);
  };
}
function jaViu() {
  try {
    if (!boasVindasVista()) return true; // espera a janela de boas-vindas fechar
    return localStorage.getItem(CHAVE) === VERSAO;
  } catch {
    return true; // navegador sem localStorage: não insiste no aviso
  }
}

export default function AvisoCookies() {
  // No servidor conta como "já viu", para o aviso não piscar na primeira pintura.
  const visto = useSyncExternalStore(assinar, jaViu, () => true);
  if (visto) return null;

  function entendi() {
    try {
      localStorage.setItem(CHAVE, VERSAO);
    } catch {
      /* sem localStorage: o aviso some só nesta visita */
    }
    ouvintes.forEach((f) => f());
  }

  return (
    <div
      role="region"
      aria-label="Aviso de cookies"
      /* antes: className="anim-subir-aviso fixed ..." — aviso-cookies sobe acima da barra de baixo no celular */
      className="aviso-cookies anim-subir-aviso fixed inset-x-0 bottom-0 z-40 p-3 md:p-5"
    >
      <div className="mx-auto flex max-w-[1100px] flex-col gap-4 rounded-2xl border border-borda-forte bg-painel/95 p-5 shadow-[0_-8px_40px_rgba(0,0,0,0.5)] backdrop-blur md:flex-row md:items-center">
        <span className="planeta-pulso hidden shrink-0 md:block">
          <Planeta tamanho={48} fundo="#111a15" />
        </span>
        <div className="flex-1 text-sm leading-relaxed text-texto-2">
          <p className="font-display text-xl tracking-[0.04em] text-texto">🍪 Usamos cookies só para o essencial</p>
          <p>
            O OtakuVerso usa um cookie para manter você conectado à sua conta. Não usamos cookies de propaganda nem de
            rastreamento.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={entendi}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-neon px-6 text-[15px] font-extrabold text-neon-escuro transition hover:scale-[1.03] hover:bg-neon-claro active:scale-[0.97]"
          >
            Entendi
          </button>
          <Link
            href="/privacidade#cookies"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-borda-forte px-5 text-sm font-bold text-texto transition hover:border-neon hover:text-neon"
          >
            Política de privacidade
          </Link>
        </div>
      </div>
    </div>
  );
}
