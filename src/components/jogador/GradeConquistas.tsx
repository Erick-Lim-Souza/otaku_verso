import type { ConquistaAvaliada } from "@/lib/conquistas";

// Cartões das conquistas (04/12/2026): liberadas com brilho neon; as outras com cadeado e progresso.
export default function GradeConquistas({ conquistas }: { conquistas: ConquistaAvaliada[] }) {
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {conquistas.map((c) => (
        <li
          key={c.id}
          className={`flex items-center gap-4 rounded-2xl border p-4 ${
            c.liberada ? "border-neon/50 bg-neon/5 shadow-[0_0_18px_rgba(0,255,136,0.12)]" : "border-borda bg-painel"
          }`}
        >
          <span
            className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-3xl ${c.liberada ? "bg-neon/15" : "bg-fundo-escuro grayscale"}`}
            aria-hidden="true"
          >
            {c.liberada ? c.emblema : "🔒"}
          </span>
          <div className="min-w-0 flex-1">
            <p className={`font-display text-[22px] leading-tight tracking-[0.03em] ${c.liberada ? "text-neon" : "text-texto"}`}>
              {c.nome}
              <span className="sr-only">{c.liberada ? " (liberada)" : " (bloqueada)"}</span>
            </p>
            <p className="text-xs text-suave">{c.descricao}</p>
            {!c.liberada && (
              <div className="mt-2 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-fundo-escuro" aria-hidden="true">
                  <div className="h-full rounded-full bg-neon/70" style={{ width: `${Math.round((c.atual / c.meta) * 100)}%` }} />
                </div>
                <span className="text-[11px] font-bold text-apagado">
                  {c.atual}/{c.meta}
                </span>
              </div>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
