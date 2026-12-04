"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { resgatarConquista, resgatarTodas } from "@/app/acoes/conquistas";
import BarraNivel from "@/components/jogador/BarraNivel";
import GradeConquistas from "@/components/jogador/GradeConquistas";
import { GRUPOS, type ConquistaAvaliada } from "@/lib/conquistas";
import { conferirConquistas } from "@/lib/janelas";
import { nivelDoXp } from "@/lib/jogador";
import { XP } from "@/lib/lista";

// Tela de Conquistas (04/12/2026): nível com a barra de XP e as 100 conquistas por grupo.
// "Receber +XP" leva o XP para a conta na hora: a barra enche e o "+XP" sobe na tela.
export default function PainelConquistas({
  inicial,
  xpInicial,
  podeReceber,
}: {
  inicial: ConquistaAvaliada[];
  xpInicial: number;
  /** false enquanto o banco não está configurado (tela de exemplo) */
  podeReceber: boolean;
}) {
  const router = useRouter();
  const [conquistas, setConquistas] = useState(inicial);
  const [xp, setXp] = useState(xpInicial);
  const [recebendo, setRecebendo] = useState<string | null>(null);
  const [ganho, setGanho] = useState<{ xp: number; chave: number } | null>(null);
  const [subiu, setSubiu] = useState(0);
  const [erro, setErro] = useState<string | null>(null);

  const n = nivelDoXp(xp);
  const liberadas = conquistas.filter((c) => c.liberada).length;
  const aReceber = conquistas.filter((c) => c.liberada && !c.resgatada);
  const xpAReceber = aReceber.reduce((a, c) => a + c.xp, 0);

  function aplicar(ids: string[], xpGanho: number) {
    setConquistas((l) => l.map((c) => (ids.includes(c.id) ? { ...c, resgatada: true } : c)));
    if (nivelDoXp(xp + xpGanho).nivel > nivelDoXp(xp).nivel) setSubiu((s) => s + 1);
    setXp(xp + xpGanho);
    setGanho({ xp: xpGanho, chave: Date.now() });
    router.refresh();
    conferirConquistas(); // subir de nível pode liberar uma conquista nova
  }

  async function receber(id: string) {
    setErro(null);
    setRecebendo(id);
    const r = await resgatarConquista(id).catch(() => null);
    setRecebendo(null);
    if (!r || !r.ok) return setErro(r && !r.ok ? r.erro : "Não deu certo agora. Tente de novo.");
    aplicar([id], r.xp);
  }

  async function receberTodas() {
    setErro(null);
    setRecebendo("todas");
    const ids = aReceber.map((c) => c.id);
    const r = await resgatarTodas().catch(() => null);
    setRecebendo(null);
    if (!r || !r.ok) return setErro(r && !r.ok ? r.erro : "Não deu certo agora. Tente de novo.");
    aplicar(ids, r.xp);
  }

  return (
    <>
      <header className="flex flex-col gap-2">
        <p className="text-xs font-extrabold tracking-[0.12em] text-neon">JOGADOR</p>
        <h1 className="font-display text-[52px] leading-none tracking-[0.03em]">Conquistas</h1>
        <p className="text-sm text-suave">
          {liberadas} de {conquistas.length} liberadas
        </p>
      </header>

      <section className="relative flex flex-col gap-4 rounded-[20px] border border-borda bg-painel p-6 md:flex-row md:items-center md:gap-8 md:p-8">
        <div className="relative shrink-0">
          <p className="text-xs font-extrabold tracking-[0.12em] text-apagado">NÍVEL</p>
          <p key={subiu} className={`font-display text-7xl leading-none text-neon ${subiu ? "anim-nivel-subiu" : ""}`}>
            {n.nivel}
          </p>
          {ganho && ganho.xp > 0 && (
            <span key={ganho.chave} className="anim-xp-subir pointer-events-none absolute -right-24 top-4 whitespace-nowrap font-display text-4xl text-neon [text-shadow:0_0_14px_#00ff88]">
              +{ganho.xp} XP
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <BarraNivel xp={xp} />
          <p className="text-sm text-suave" aria-live="polite">
            Faltam <strong className="text-texto">{n.proximo - n.atual} XP</strong> para o nível {n.nivel + 1}. Total: {xp.toLocaleString("pt-BR")} XP.
          </p>
          <p className="text-xs text-apagado">
            +{XP.porObra} XP por obra na lista · +{XP.porCompleta} XP quando completa · +{XP.porNota} XP quando dá nota · e o XP de cada conquista ao
            receber
          </p>
        </div>
      </section>

      {podeReceber && aReceber.length > 0 && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neon bg-neon/10 p-5 shadow-[0_0_24px_rgba(0,255,136,0.2)]">
          <div>
            <p className="font-display text-[28px] leading-none tracking-[0.04em] text-neon">
              {aReceber.length === 1 ? "1 conquista esperando você" : `${aReceber.length} conquistas esperando você`}
            </p>
            <p className="mt-1 text-sm text-texto-2">O XP só entra na conta quando você recebe. São +{xpAReceber} XP ao todo.</p>
          </div>
          <button
            type="button"
            onClick={receberTodas}
            disabled={Boolean(recebendo)}
            className="rounded-xl bg-neon px-5 py-2.5 text-sm font-extrabold text-neon-escuro shadow-[0_0_20px_rgba(0,255,136,0.4)] transition hover:scale-[1.03] hover:bg-neon-claro active:scale-[0.97] disabled:opacity-60"
          >
            {recebendo === "todas" ? "Recebendo…" : `Receber todas (+${xpAReceber} XP)`}
          </button>
        </section>
      )}

      {erro && (
        <p role="alert" className="rounded-xl border border-red-400/50 bg-red-500/10 px-4 py-3 text-sm font-bold text-red-200">
          {erro}
        </p>
      )}

      {GRUPOS.map((g) => {
        const doGrupo = conquistas.filter((c) => c.grupo === g.id);
        if (doGrupo.length === 0) return null;
        const feitas = doGrupo.filter((c) => c.liberada).length;
        return (
          <section key={g.id} aria-labelledby={`grupo-${g.id}`}>
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <h2 id={`grupo-${g.id}`} className="font-display text-[30px] leading-none tracking-[0.04em]">
                {g.nome} <span className="text-lg text-apagado">{feitas}/{doGrupo.length}</span>
              </h2>
              <p className="text-xs text-apagado">{g.descricao}</p>
            </div>
            <GradeConquistas conquistas={doGrupo} aoReceber={podeReceber ? receber : undefined} recebendo={recebendo} />
          </section>
        );
      })}
    </>
  );
}
