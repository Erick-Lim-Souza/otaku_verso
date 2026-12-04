import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AvisoSemBanco from "@/components/conta/AvisoSemBanco";
import BarraNivel from "@/components/jogador/BarraNivel";
import GradeConquistas from "@/components/jogador/GradeConquistas";
import { sessaoAtual } from "@/lib/auth";
import { avaliarConquistas, type Estatisticas } from "@/lib/conquistas";
import { bancoConfigurado } from "@/lib/db";
import { nivelDoXp } from "@/lib/jogador";
import { XP } from "@/lib/lista";
import { resumoDaLista } from "@/lib/lista-servidor";

export const metadata: Metadata = { title: "Conquistas", robots: { index: false, follow: false } };

// Números de exemplo, só para ver a tela enquanto o banco não está configurado.
const EXEMPLO: Estatisticas = { total: 12, completos: 3, comNota: 4, xp: 260, porTipo: { ANIME: 8, MANGA: 4, NOVEL: 0 } };

// Conquistas e nível (04/12/2026): tudo calculado a partir da Minha Lista.
export default async function Page() {
  const sessao = await sessaoAtual();
  if (bancoConfigurado && !sessao) redirect("/entrar?voltar=/conquistas");

  const r = sessao ? await resumoDaLista(sessao.user.id) : null;
  const e: Estatisticas = r ? { total: r.total, completos: r.completos, comNota: r.comNota, xp: r.xp, porTipo: r.porTipo } : EXEMPLO;
  const conquistas = avaliarConquistas(e);
  const liberadas = conquistas.filter((c) => c.liberada).length;
  const n = nivelDoXp(e.xp);

  return (
    <main className="mx-auto flex max-w-[1100px] flex-col gap-8 px-5 py-12 md:px-10">
      {!bancoConfigurado && <AvisoSemBanco />}
      <header className="flex flex-col gap-2">
        <p className="text-xs font-extrabold tracking-[0.12em] text-neon">JOGADOR</p>
        <h1 className="font-display text-[52px] leading-none tracking-[0.03em]">Conquistas</h1>
        <p className="text-sm text-suave">
          {liberadas} de {conquistas.length} liberadas
        </p>
      </header>

      <section className="flex flex-col gap-4 rounded-[20px] border border-borda bg-painel p-6 md:flex-row md:items-center md:gap-8 md:p-8">
        <div className="shrink-0">
          <p className="text-xs font-extrabold tracking-[0.12em] text-apagado">NÍVEL</p>
          <p className="font-display text-7xl leading-none text-neon">{n.nivel}</p>
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <BarraNivel xp={e.xp} />
          <p className="text-sm text-suave">
            Faltam <strong className="text-texto">{n.proximo - n.atual} XP</strong> para o nível {n.nivel + 1}. Total: {e.xp} XP.
          </p>
          <p className="text-xs text-apagado">
            +{XP.porObra} XP por obra na lista · +{XP.porCompleta} XP quando completa · +{XP.porNota} XP quando dá nota
          </p>
        </div>
      </section>

      <GradeConquistas conquistas={conquistas} />

      <Link href="/minha-lista" className="self-start rounded-xl bg-neon px-5 py-2.5 text-sm font-extrabold text-neon-escuro transition hover:scale-[1.03] hover:bg-neon-claro active:scale-[0.97]">
        Ir para a Minha Lista →
      </Link>
    </main>
  );
}
