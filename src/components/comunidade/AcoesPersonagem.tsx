"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { avaliarPersonagem, favoritarPersonagem } from "@/app/acoes/personagens";
import { conferirConquistas } from "@/lib/janelas";

// Ações na página do personagem (04/12/2026): ❤ Favoritar, estrelas de 1 a 5 e a "Nota dos fãs".
// Muda na tela na hora e desfaz se o servidor recusar.
export default function AcoesPersonagem({
  personagemId,
  nome,
  inicial,
  fas,
  logado,
}: {
  personagemId: number;
  nome: string;
  inicial: { favorito: boolean; nota: number | null } | null;
  fas: { media: number | null; total: number; favoritos: number };
  logado: boolean;
}) {
  const router = useRouter();
  const caminho = usePathname();
  const [favorito, setFavorito] = useState(inicial?.favorito ?? false);
  const [nota, setNota] = useState<number | null>(inicial?.nota ?? null);
  const [passando, setPassando] = useState<number | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [, iniciar] = useTransition();

  function depois(r: { ok: boolean; erro?: string }, desfazer: () => void) {
    if (!r.ok) {
      desfazer();
      setErro(r.erro ?? "Não deu certo agora.");
      return;
    }
    router.refresh();
    conferirConquistas();
  }

  function trocarFavorito() {
    setErro(null);
    const novo = !favorito;
    setFavorito(novo);
    iniciar(async () => {
      const r = await favoritarPersonagem(personagemId, novo).catch(() => ({ ok: false as const, erro: "Não deu certo agora." }));
      depois(r, () => setFavorito(!novo));
    });
  }

  function darNota(n: number) {
    setErro(null);
    const antes = nota;
    const nova = n === nota ? null : n; // clicar na mesma estrela tira a nota
    setNota(nova);
    iniciar(async () => {
      const r = await avaliarPersonagem(personagemId, nova).catch(() => ({ ok: false as const, erro: "Não deu certo agora." }));
      depois(r, () => setNota(antes));
    });
  }

  const mostrada = passando ?? nota ?? 0;
  const voltar = `/entrar?voltar=${encodeURIComponent(caminho)}`;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-borda bg-painel p-5">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        {/* Nota dos fãs */}
        <div>
          <p className="text-xs font-extrabold tracking-[0.1em] text-apagado">NOTA DOS FÃS</p>
          {fas.media !== null ? (
            <p className="font-display text-[34px] leading-none text-estrela">
              ★ {fas.media.toFixed(1).replace(".", ",")}
              <span className="ml-2 align-middle font-sans text-xs font-bold text-apagado">
                {fas.total} {fas.total === 1 ? "voto" : "votos"}
              </span>
            </p>
          ) : (
            <p className="text-sm text-suave">Ninguém deu estrelas ainda. Seja o primeiro!</p>
          )}
        </div>
        <p className="text-sm text-suave">
          <strong className="text-texto">❤ {fas.favoritos.toLocaleString("pt-BR")}</strong>{" "}
          {fas.favoritos === 1 ? "jogador favoritou" : "jogadores favoritaram"}
        </p>
      </div>

      {logado ? (
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={trocarFavorito}
            aria-pressed={favorito}
            className={`inline-flex h-11 items-center gap-2 rounded-xl px-5 text-[15px] font-extrabold transition hover:scale-[1.03] active:scale-[0.97] ${
              favorito ? "bg-[#ff4d7d] text-white shadow-[0_0_20px_rgba(255,77,125,0.45)]" : "border-2 border-borda-forte text-texto hover:border-[#ff4d7d] hover:text-[#ff7da0]"
            }`}
          >
            <span aria-hidden="true" className={favorito ? "anim-emblema" : ""}>
              {favorito ? "❤" : "♡"}
            </span>
            {favorito ? "Favorito" : "Favoritar"}
          </button>

          <div className="flex items-center gap-1" role="radiogroup" aria-label={`Sua nota para ${nome}`} onMouseLeave={() => setPassando(null)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={nota === n}
                aria-label={`${n} ${n === 1 ? "estrela" : "estrelas"}`}
                onClick={() => darNota(n)}
                onMouseEnter={() => setPassando(n)}
                className={`text-3xl leading-none transition hover:scale-125 ${n <= mostrada ? "text-estrela [text-shadow:0_0_10px_rgba(255,200,0,0.5)]" : "text-borda-forte"}`}
              >
                ★
              </button>
            ))}
            <span className="ml-2 text-xs font-bold text-apagado">{nota ? "Sua nota" : "Dê sua nota"}</span>
          </div>
        </div>
      ) : (
        <Link href={voltar} className="w-fit rounded-xl border-2 border-neon px-5 py-2.5 text-sm font-extrabold text-neon transition hover:bg-neon hover:text-neon-escuro">
          ❤ Entre para favoritar e dar estrelas
        </Link>
      )}

      {erro && (
        <p role="alert" className="text-sm font-bold text-red-300">
          {erro}
        </p>
      )}
    </div>
  );
}
