"use client";

import Janela from "@/components/ui/Janela";
import Medalha from "@/components/conquistas/Medalha";
import { GRUPOS, type ConquistaAvaliada } from "@/lib/conquistas";
import { NOMES_NIVEL } from "@/lib/medalhas";

// Janela de detalhes da conquista (08/12/2026): ao clicar numa conquista liberada, mostra o selo grande,
// o nível da moldura, como conquistar, o XP e, nas escadas, o degrau atual e a próxima conquista.
// Em /conquistas quem passa aoReceber ganha o botão "Receber"; no perfil público é só para ver.

const COR_NIVEL = {
  1: "border-[#d69a5d]/60 bg-[#d69a5d]/10 text-[#e3a76b]",
  2: "border-[#38bdf8]/60 bg-[#38bdf8]/10 text-[#bfe9ff]",
  3: "border-[#f5c542]/60 bg-[#f5c542]/10 text-[#ffe08a]",
  4: "border-[#7fe9ff]/70 bg-[#7fe9ff]/10 text-[#dff7ff]",
} as const;

export default function DetalheConquista({
  conquista: c,
  aoFechar,
  aoReceber,
  recebendo,
}: {
  conquista: ConquistaAvaliada | null;
  aoFechar: () => void;
  aoReceber?: (id: string) => void;
  recebendo?: string | null;
}) {
  const grupo = c ? GRUPOS.find((g) => g.id === c.grupo) : null;
  const podeReceber = Boolean(c && c.liberada && !c.resgatada && aoReceber);
  return (
    <Janela aberta={Boolean(c)} aoFechar={aoFechar} rotulo="detalhe-conquista-titulo">
      {c && (
        <>
          <div className="grid h-[210px] w-full place-items-center">
            <Medalha key={c.id} icone={c.icone} nivel={c.nivel} tamanho={150} className="anim-emblema" />
          </div>

          <p className={`rounded-full border px-3 py-0.5 text-xs font-extrabold tracking-[0.14em] ${COR_NIVEL[c.nivel]}`}>
            MEDALHA {NOMES_NIVEL[c.nivel].toUpperCase()}
          </p>

          <div className="flex flex-col gap-1">
            <h2 id="detalhe-conquista-titulo" className="font-display text-[40px] leading-none tracking-[0.04em] text-neon">
              {c.nome}
            </h2>
            {grupo && <p className="text-xs font-bold tracking-[0.08em] text-apagado">{grupo.nome.toUpperCase()}</p>}
          </div>

          <div className="w-full rounded-2xl border border-borda bg-fundo-escuro/60 p-4 text-left">
            <p className="text-[11px] font-extrabold tracking-[0.12em] text-apagado">COMO CONQUISTAR</p>
            <p className="mt-1 text-sm leading-relaxed text-texto-2">{c.descricao}</p>
            {c.degrau && (
              <p className="mt-2 text-xs font-bold text-suave">
                Degrau {c.degrau.posicao} de {c.degrau.total} desta escada
              </p>
            )}
          </div>

          <p className={`rounded-full border px-4 py-1 text-sm font-extrabold ${c.resgatada ? "border-neon/50 bg-neon/10 text-neon" : "border-borda-forte text-texto"}`}>
            {c.resgatada ? `✓ +${c.xp} XP recebidos` : `Recompensa: +${c.xp} XP`}
          </p>

          {podeReceber && (
            <button
              type="button"
              onClick={() => aoReceber?.(c.id)}
              disabled={Boolean(recebendo)}
              className="rounded-xl bg-neon px-5 py-2.5 text-sm font-extrabold text-neon-escuro shadow-[0_0_20px_rgba(0,255,136,0.4)] transition hover:scale-[1.03] hover:bg-neon-claro active:scale-[0.97] disabled:opacity-60"
            >
              {recebendo === c.id ? "Recebendo…" : `Receber +${c.xp} XP`}
            </button>
          )}

          {c.degrau?.proxima && (
            <div className="flex w-full items-center gap-4 rounded-2xl border border-dashed border-borda-forte p-3 text-left">
              <Medalha icone={c.degrau.proxima.icone} nivel={c.degrau.proxima.nivel} liberada={false} tamanho={48} enfeites={false} className="mx-1" />
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold tracking-[0.12em] text-apagado">PRÓXIMA DA ESCADA</p>
                <p className="font-bold text-texto">{c.degrau.proxima.nome}</p>
                <p className="text-xs text-suave">
                  {c.degrau.proxima.descricao} · +{c.degrau.proxima.xp} XP · Medalha {NOMES_NIVEL[c.degrau.proxima.nivel]}
                </p>
              </div>
            </div>
          )}
          {c.degrau && !c.degrau.proxima && <p className="text-xs font-bold text-neon">Topo da escada alcançado!</p>}
        </>
      )}
    </Janela>
  );
}
