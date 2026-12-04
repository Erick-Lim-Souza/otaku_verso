import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AvisoSemBanco from "@/components/conta/AvisoSemBanco";
import { sessaoAtual } from "@/lib/auth";
import { bancoConfigurado } from "@/lib/db";
// import { emblemaDaClasse, nivelDoXp } from "@/lib/jogador"; // antes da foto e da Minha Lista
import { nivelDoXp } from "@/lib/jogador";
import Avatar from "@/components/conta/Avatar";
import { XP } from "@/lib/lista";
import { resumoDaLista } from "@/lib/lista-servidor";

export const metadata: Metadata = { title: "Meu perfil", robots: { index: false, follow: false } };

type DadosPerfil = {
  nick: string;
  universo: string | null;
  raca: string | null;
  classe: string | null;
  foto: string | null;
  moldura: string | null; // moldura animada do avatar (04/12/2026)
  xp: number;
  desde: Date;
};

// Jogador de exemplo, mostrado só enquanto o banco não está configurado (para ver o visual).
const EXEMPLO: DadosPerfil = {
  nick: "Viajante",
  universo: "Isekai",
  raca: "Elfo",
  classe: "Mago",
  foto: null,
  moldura: null,
  xp: 40,
  desde: new Date(),
};

export default async function Page(props: PageProps<"/perfil">) {
  const sp = await props.searchParams;
  const sessao = await sessaoAtual();
  if (bancoConfigurado && !sessao) redirect("/entrar?voltar=/perfil");

  const u = sessao?.user;
  // XP e contadores vêm da Minha Lista (antes: campo xp fixo do usuário)
  const resumo = u ? await resumoDaLista(u.id) : null;
  const p: DadosPerfil = u
    ? {
        nick: u.name,
        universo: u.universo ?? null,
        raca: u.raca ?? null,
        classe: u.classe ?? null,
        foto: u.image ?? null,
        moldura: u.moldura ?? null,
        // xp: u.xp ?? 0,
        xp: resumo?.xp ?? 0,
        desde: new Date(u.createdAt),
      }
    : EXEMPLO;
  const n = nivelDoXp(p.xp);
  const pct = Math.round((n.atual / n.proximo) * 100);

  return (
    <main className="mx-auto flex max-w-[1100px] flex-col gap-8 px-5 py-12 md:px-10">
      {!bancoConfigurado && <AvisoSemBanco />}
      {sp.bemvindo && <p className="rounded-xl border border-neon/40 bg-neon/10 px-4 py-3 text-sm font-bold text-neon">Conta criada! Bem-vindo ao OtakuVerso, {p.nick}.</p>}

      {/* Cartão do jogador */}
      <section className="relative overflow-hidden rounded-[20px] border border-borda bg-painel">
        <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-neon/10 blur-[90px]" />
        <div className="relative flex flex-wrap items-center gap-6 p-7 md:p-9">
          {/* Antes da foto: <span ...>{emblemaDaClasse(p.classe)}</span> (só o emblema) */}
          {/* Antes das molduras: <Avatar foto={p.foto} classe={p.classe} tamanho={112} className="border-2 border-neon shadow-[0_0_30px_rgba(0,255,136,0.25)]" /> */}
          <Avatar foto={p.foto} classe={p.classe} tamanho={112} moldura={p.moldura} />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <p className="text-xs font-extrabold tracking-[0.12em] text-neon">JOGADOR · NÍVEL {n.nivel}</p>
            <h1 className="truncate font-display text-[56px] leading-none tracking-[0.03em]">{p.nick}</h1>
            <p className="text-sm text-suave">
              {[p.raca, p.classe].filter(Boolean).join(" · ") || "Sem classe"}
              {p.universo ? ` · Universo: ${p.universo}` : ""}
            </p>
            <div className="mt-2 max-w-md">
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
                <div className="h-full rounded-full bg-neon shadow-[0_0_12px_rgba(0,255,136,0.6)]" style={{ width: `${pct}%` }} />
              </div>
            </div>
            <p className="text-xs text-apagado">
              Membro desde {p.desde.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
            </p>
          </div>
          <Link
            href="/configuracoes"
            className="rounded-xl border border-borda-forte px-5 py-2.5 text-sm font-bold text-texto hover:border-neon hover:text-neon"
          >
            Editar perfil
          </Link>
        </div>
      </section>

      {/* Estatísticas da Minha Lista (antes: contadores fixos em 0 e o aviso "Minha Lista · em breve") */}
      <section className="grid gap-4 sm:grid-cols-3">
        {([
          ["Animes", "ANIME", "anime"],
          ["Mangás", "MANGA", "manga"],
          ["Light Novels", "NOVEL", "novel"],
        ] as const).map(([rotulo, tipo, url]) => (
          <Link
            key={tipo}
            href={`/minha-lista?tipo=${url}`}
            className="rounded-2xl border border-borda bg-painel p-5 transition hover:-translate-y-0.5 hover:border-neon/60"
          >
            <p className="text-xs font-extrabold tracking-[0.1em] text-apagado">{rotulo.toUpperCase()} NA LISTA</p>
            <p className="mt-1 font-display text-5xl text-neon">{resumo?.porTipo[tipo] ?? 0}</p>
          </Link>
        ))}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-borda bg-painel p-6">
        <div>
          <p className="font-display text-3xl tracking-[0.04em]">Como ganhar XP</p>
          <p className="mt-1 text-sm text-suave">
            +{XP.porObra} XP por obra na lista · +{XP.porCompleta} XP quando completa · +{XP.porNota} XP quando dá nota
          </p>
        </div>
        <Link href="/minha-lista" className="rounded-xl bg-neon px-5 py-2.5 text-sm font-extrabold text-neon-escuro transition hover:bg-neon-claro hover:scale-[1.03] active:scale-[0.97]">
          Ver minha lista →
        </Link>
      </section>
    </main>
  );
}
