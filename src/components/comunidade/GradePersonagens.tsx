// import Image from "next/image"; // antes de 05/12/2026
import Image from "@/components/ui/Imagem"; // com plano B quando a imagem falha
import Link from "next/link";

// Personagens favoritos do jogador (04/12/2026): no Perfil e no perfil público.
export default function GradePersonagens({
  personagens,
}: {
  personagens: { personagemId: number; nome: string; imagem: string; nota: number | null }[];
}) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-3">
      {personagens.map((p) => (
        <li key={p.personagemId}>
          <Link href={`/personagens/${p.personagemId}`} className="card-obra group block overflow-hidden rounded-[14px] border border-borda bg-painel">
            <div className="relative aspect-[2/3] overflow-hidden bg-[#173A2A]">
              {p.imagem && <Image src={p.imagem} alt={`Imagem de ${p.nome}`} fill sizes="(max-width: 768px) 33vw, 130px" className="card-obra-capa object-cover" />}
              <span className="absolute left-2 top-2 rounded-md bg-[#ff4d7d] px-1.5 py-0.5 text-[11px] font-extrabold text-white" aria-label="Favorito">
                ❤
              </span>
              {p.nota && (
                <span className="absolute right-2 top-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[11px] font-bold text-estrela" aria-label={`${p.nota} estrelas`}>
                  {"★".repeat(p.nota)}
                </span>
              )}
            </div>
            <p className="truncate px-2.5 py-2 text-sm font-bold">{p.nome}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
