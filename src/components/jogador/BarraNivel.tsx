import { nivelDoXp } from "@/lib/jogador";

// Barra de XP até o próximo nível (04/12/2026). Antes ficava só dentro de /perfil;
// agora o Perfil, as Conquistas e o perfil público usam a mesma.
export default function BarraNivel({ xp, className = "" }: { xp: number; className?: string }) {
  const n = nivelDoXp(xp);
  const pct = Math.round((n.atual / n.proximo) * 100);
  return (
    <div className={className}>
      <div className="mb-1 flex justify-between text-xs font-bold text-apagado">
        <span>XP</span>
        <span>
          {n.atual} / {n.proximo}
        </span>
      </div>
      <div
        className="h-2.5 overflow-hidden rounded-full bg-fundo-escuro"
        role="progressbar"
        aria-label="Experiência até o próximo nível"
        aria-valuenow={n.atual}
        aria-valuemin={0}
        aria-valuemax={n.proximo}
      >
        {/* transition desde 04/12/2026: a barra enche devagar ao receber XP de conquista */}
        <div className="h-full rounded-full bg-neon shadow-[0_0_12px_rgba(0,255,136,0.6)] transition-[width] duration-1000 ease-out" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
