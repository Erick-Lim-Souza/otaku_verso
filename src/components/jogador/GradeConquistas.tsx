"use client";

import { useState } from "react";
import Medalha from "@/components/conquistas/Medalha";
import DetalheConquista from "@/components/conquistas/DetalheConquista";
import type { ConquistaAvaliada } from "@/lib/conquistas";
import { NOMES_NIVEL } from "@/lib/medalhas";

// Cartões das conquistas (04/12/2026): liberadas com brilho neon; as outras com cadeado e progresso.
// Desde 04/12/2026 (100 conquistas): cada cartão mostra o XP da recompensa. Em /conquistas,
// quem passa aoReceber ganha o botão "Receber +XP" nas liberadas que ainda não foram recebidas.
// Desde 08/12/2026: clicar numa liberada abre a janela de detalhes (selo grande, como conquistar, XP).
export default function GradeConquistas({
  conquistas,
  aoReceber,
  recebendo,
}: {
  conquistas: ConquistaAvaliada[];
  aoReceber?: (id: string) => void;
  /** id da conquista que está sendo recebida agora */
  recebendo?: string | null;
}) {
  const [abertaId, setAbertaId] = useState<string | null>(null);
  // Pega sempre a versão atual da lista (depois de "Receber", o cartão e a janela mudam juntos)
  const aberta = abertaId ? (conquistas.find((c) => c.id === abertaId) ?? null) : null;
  return (
    <>
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {conquistas.map((c) => {
        const aReceber = c.liberada && !c.resgatada && Boolean(aoReceber);
        // Secreta (08/12/2026): esconde nome, descrição e progresso até liberar
        const oculta = Boolean(c.secreta) && !c.liberada;
        return (
          <li
            key={c.id}
            className={`relative flex items-center gap-4 rounded-2xl border p-4 ${c.liberada ? "transition hover:-translate-y-0.5 hover:border-neon" : ""} ${
              aReceber
                ? "border-neon bg-neon/10 shadow-[0_0_24px_rgba(0,255,136,0.25)]"
                : c.liberada
                  ? "border-neon/50 bg-neon/5 shadow-[0_0_18px_rgba(0,255,136,0.12)]"
                  : "border-borda bg-painel"
            }`}
          >
            {c.liberada && (
              <button
                type="button"
                onClick={() => setAbertaId(c.id)}
                aria-label={`Ver detalhes de ${c.nome}`}
                className="absolute inset-0 z-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-neon"
              />
            )}
            {/* Antes das medalhas (08/12/2026): quadrado com o emoji (c.emblema) ou 🔒 */}
            <Medalha icone={c.icone} nivel={c.nivel} liberada={c.liberada} tamanho={64} className={`pointer-events-none mx-5 my-2 ${aReceber ? "anim-emblema" : ""}`} />
            <div className="pointer-events-none relative min-w-0 flex-1">
              <p className={`font-display text-[22px] leading-tight tracking-[0.03em] ${c.liberada ? "text-neon" : "text-texto"}`}>
                {oculta ? "Conquista secreta" : c.nome}
                <span className="sr-only">{c.liberada ? ` (liberada, medalha ${NOMES_NIVEL[c.nivel]})` : " (bloqueada)"}</span>
              </p>
              <p className="text-xs text-suave">{oculta ? "Continue explorando o OtakuVerso para descobrir." : c.descricao}</p>
              {!c.liberada && !oculta && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-fundo-escuro" aria-hidden="true">
                    <div className="h-full rounded-full bg-neon/70" style={{ width: `${Math.round((c.atual / c.meta) * 100)}%` }} />
                  </div>
                  <span className="text-[11px] font-bold text-apagado">
                    {c.atual.toLocaleString("pt-BR")}/{c.meta.toLocaleString("pt-BR")}
                  </span>
                </div>
              )}
              {aReceber ? (
                <button
                  type="button"
                  onClick={() => aoReceber?.(c.id)}
                  // O botão fica por cima do cartão clicável
                  style={{ pointerEvents: "auto", position: "relative", zIndex: 1 }}
                  disabled={Boolean(recebendo)}
                  className="mt-2 rounded-lg bg-neon px-3 py-1.5 text-xs font-extrabold text-neon-escuro shadow-[0_0_14px_rgba(0,255,136,0.45)] transition hover:scale-[1.04] hover:bg-neon-claro active:scale-[0.97] disabled:opacity-60"
                >
                  {recebendo === c.id ? "Recebendo…" : `Receber +${c.xp} XP`}
                </button>
              ) : (
                <p className={`mt-1 text-[11px] font-extrabold ${c.resgatada ? "text-neon" : "text-apagado"}`}>
                  {c.resgatada ? `✓ +${c.xp} XP recebidos` : `Recompensa: +${c.xp} XP`}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
    <DetalheConquista conquista={aberta} aoFechar={() => setAbertaId(null)} aoReceber={aoReceber} recebendo={recebendo} />
    </>
  );
}
