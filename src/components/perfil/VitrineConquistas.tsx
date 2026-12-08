import Medalha from "@/components/conquistas/Medalha";
import type { ConquistaAvaliada } from "@/lib/conquistas";
import { NOMES_NIVEL } from "@/lib/medalhas";

// Conquistas em destaque no perfil (08/12/2026): até 5, com o nome e o nível da medalha embaixo.
export default function VitrineConquistas({ conquistas }: { conquistas: ConquistaAvaliada[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {conquistas.map((c) => (
        <li
          key={c.id}
          title={c.descricao}
          className="group flex flex-col items-center rounded-xl border border-neon/15 bg-black/30 p-3 text-center transition hover:border-neon/50"
        >
          <span className="transition-transform group-hover:scale-110">
            <Medalha icone={c.icone} nivel={c.nivel} tamanho={56} />
          </span>
          <span className="mt-2 line-clamp-1 text-xs font-semibold text-texto">{c.nome}</span>
          <span className="text-[10px] font-bold text-neon/80">{NOMES_NIVEL[c.nivel]}</span>
        </li>
      ))}
    </ul>
  );
}
