import Link from "next/link";

// Nota OtakuVerso (04/12/2026): média das notas (1 a 10) que os jogadores dão na Minha Lista,
// mostrada em 5 estrelas (cada estrela = 2 pontos, até meia estrela). Fica em destaque;
// a nota da AniList aparece ao lado, menor.

const ESTRELA = "M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z";

function Estrela({ cheia }: { cheia: 0 | 0.5 | 1 }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path d={ESTRELA} fill="none" stroke="#00ff88" strokeOpacity="0.45" strokeWidth="1.4" strokeLinejoin="round" />
      {cheia > 0 && (
        <path
          d={ESTRELA}
          fill="#00ff88"
          style={cheia === 0.5 ? { clipPath: "inset(0 50% 0 0)" } : undefined}
          className="drop-shadow-[0_0_6px_rgba(0,255,136,0.6)]"
        />
      )}
    </svg>
  );
}

/** Cinco estrelas para uma nota de 0 a 10, arredondada para meia estrela. */
export function Estrelas({ nota }: { nota: number }) {
  const meias = Math.round(nota); // 10 pontos = 10 meias estrelas
  return (
    <span className="flex items-center gap-0.5">
      {[0, 1, 2, 3, 4].map((i) => {
        const resto = meias - i * 2;
        return <Estrela key={i} cheia={resto >= 2 ? 1 : resto === 1 ? 0.5 : 0} />;
      })}
    </span>
  );
}

export default function NotaOtakuverso({
  media,
  total,
  logado,
  voltar,
}: {
  media: number | null;
  total: number;
  logado: boolean;
  voltar: string;
}) {
  const temNota = media !== null && total > 0;
  return (
    <div className="flex flex-col gap-1" aria-label={temNota ? `Nota OtakuVerso ${media!.toFixed(1)} de 10` : "Nota OtakuVerso: sem notas ainda"}>
      <div className="flex flex-wrap items-center gap-3">
        <Estrelas nota={temNota ? media! : 0} />
        {temNota && (
          <span className="font-display text-[40px] leading-none text-neon drop-shadow-[0_0_12px_rgba(0,255,136,0.45)]">
            {media!.toFixed(1).replace(".", ",")}
          </span>
        )}
      </div>
      <p className="text-xs text-suave">
        <strong className="text-texto">Nota OtakuVerso</strong>
        {temNota ? (
          <> · {total} {total === 1 ? "nota" : "notas"}</>
        ) : logado ? (
          <> · sem notas ainda. Seja o primeiro a avaliar!</>
        ) : (
          <>
            {" "}· sem notas ainda.{" "}
            <Link href={`/entrar?voltar=${encodeURIComponent(voltar)}`} className="font-bold text-neon hover:text-neon-claro">
              Entre e seja o primeiro a avaliar!
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
