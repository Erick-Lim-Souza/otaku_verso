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
import { resumoDaLista, xpDosJogadores } from "@/lib/lista-servidor";
import BarraNivel from "@/components/jogador/BarraNivel";
import BotaoCopiarLink from "@/components/jogador/BotaoCopiarLink";
// import Medalha from "@/components/conquistas/Medalha"; // antes da vitrine (08/12/2026)
import { avaliarConquistas, ESTATISTICAS_VAZIAS, mensagemConvite } from "@/lib/conquistas";
import { conquistasDoJogador } from "@/lib/conquistas-servidor";
import GradePersonagens from "@/components/comunidade/GradePersonagens";
import PainelAmigos from "@/components/comunidade/PainelAmigos";
import SeloModerador from "@/components/comunidade/SeloModerador"; // 08/12/2026
import { ehAdmin } from "@/lib/comentarios-servidor";
import { amigosDe, pedidosRecebidos } from "@/lib/amizade-servidor";
import { favoritosDoJogador } from "@/lib/personagens-servidor";
import { perfilEhPublico } from "@/lib/jogador-publico";
import CapaPerfil from "@/components/perfil/CapaPerfil";
import TopObras from "@/components/perfil/TopObras";
import VitrineConquistas from "@/components/perfil/VitrineConquistas";
import { conquistasEmDestaque } from "@/lib/vitrine";
import { vitrineDe } from "@/lib/vitrine-servidor";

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
  // const pct = Math.round((n.atual / n.proximo) * 100); // antes da BarraNivel (04/12/2026)
  // Conquistas e perfil público (04/12/2026)
  // antes: avaliarConquistas({ total, completos, comNota, xp, porTipo }) só com a lista (16 conquistas)
  const dados = u ? await conquistasDoJogador(u.id) : null;
  const conquistas = dados?.conquistas ?? avaliarConquistas({ ...ESTATISTICAS_VAZIAS, xp: p.xp });
  // As mais difíceis primeiro na vitrine (as últimas de cada escada valem mais XP)
  const liberadas = conquistas.filter((c) => c.liberada).sort((a, b) => b.xp - a.xp);
  const aReceber = conquistas.filter((c) => c.liberada && !c.resgatada).length;
  const publico = u ? await perfilEhPublico(u.id) : false;
  // Personagens favoritos (04/12/2026)
  const favoritos = u ? await favoritosDoJogador(u.id, 12) : [];
  // Amizades (04/12/2026)
  const [pedidos, amigos] = u ? await Promise.all([pedidosRecebidos(u.id), amigosDe(u.id)]) : [[], []];
  const xpAmigos = await xpDosJogadores(amigos.map((a) => a.id)); // nível no card de Amigos (08/12/2026)
  // Vitrine (08/12/2026, SQL 009): capa, Top 5 obras e conquistas em destaque
  const vitrine = u ? await vitrineDe(u.id) : null;
  const destaques = conquistasEmDestaque(conquistas, vitrine?.fixadas ?? []);

  return (
    <main className="mx-auto flex max-w-[1100px] flex-col gap-8 px-5 py-12 md:px-10">
      {!bancoConfigurado && <AvisoSemBanco />}
      {sp.bemvindo && <p className="rounded-xl border border-neon/40 bg-neon/10 px-4 py-3 text-sm font-bold text-neon">Conta criada! Bem-vindo ao OtakuVerso, {p.nick}.</p>}

      {/* Cartão do jogador */}
      <section className="relative overflow-hidden rounded-[20px] border border-borda bg-painel">
        {/* antes (08/12/2026): só o brilho verde <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-neon/10 blur-[90px]" /> */}
        <CapaPerfil capa={vitrine?.capa ?? null} posicao={vitrine?.posicaoCapa} />
        <div className="relative flex flex-wrap items-center gap-6 p-7 md:p-9">
          {/* Antes da foto: <span ...>{emblemaDaClasse(p.classe)}</span> (só o emblema) */}
          {/* Antes das molduras: <Avatar foto={p.foto} classe={p.classe} tamanho={112} className="border-2 border-neon shadow-[0_0_30px_rgba(0,255,136,0.25)]" /> */}
          <Avatar foto={p.foto} classe={p.classe} tamanho={112} moldura={p.moldura} />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            {/* antes (08/12/2026): só o <p> JOGADOR · NÍVEL, sem o selo de Moderador */}
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-extrabold tracking-[0.12em] text-neon">JOGADOR · NÍVEL {n.nivel}</p>
              {ehAdmin(u?.email) && <SeloModerador grande />}
            </div>
            <h1 className="truncate font-display text-[56px] leading-none tracking-[0.03em]">{p.nick}</h1>
            <p className="text-sm text-suave">
              {[p.raca, p.classe].filter(Boolean).join(" · ") || "Sem classe"}
              {p.universo ? ` · Universo: ${p.universo}` : ""}
            </p>
            {/* antes: a barra de XP ficava escrita aqui (agora é o componente BarraNivel) */}
            <BarraNivel xp={p.xp} className="mt-2 max-w-md" />
            <p className="text-xs text-apagado">
              Membro desde {p.desde.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
            </p>
          </div>
          {/* antes: href="/configuracoes"; desde 08/12/2026 abre a aba Vitrine (capa, Top 5 e conquistas) */}
          <Link
            href="/configuracoes?aba=vitrine"
            className="rounded-xl border border-borda-forte bg-painel/70 px-5 py-2.5 text-sm font-bold text-texto hover:border-neon hover:text-neon"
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

      {/* Conquistas (04/12/2026): as últimas liberadas e o link para a página inteira */}
      {/* antes (08/12/2026): só uma fileira de até 8 medalhas pequenas; agora a vitrine de até 5 em destaque */}
      <section className="flex flex-col gap-5 rounded-2xl border border-borda bg-painel p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="font-display text-3xl tracking-[0.04em]">
            Conquistas <span className="text-xl text-apagado">{liberadas.length}/{conquistas.length}</span>
          </p>
          {/* Antes das medalhas (08/12/2026): os 8 emojis (c.emblema) separados por espaço */}
          {/* <p className="mt-2 flex flex-wrap items-center gap-1.5" aria-label={...}>
            {liberadas.length ? (
              liberadas.slice(0, 8).map((c) => <Medalha key={c.id} icone={c.icone} nivel={c.nivel} tamanho={36} enfeites={false} />)
            ) : (
              <span className="text-sm text-suave">Adicione obras à lista para liberar a primeira.</span>
            )}
          </p> */}
          {liberadas.length === 0 ? (
            <p className="mt-2 text-sm text-suave">Adicione obras à lista para liberar a primeira.</p>
          ) : (
            u && (
              <Link href="/configuracoes?aba=vitrine#conquistas-fixadas" className="mt-1 inline-block text-xs font-bold text-apagado hover:text-neon">
                {vitrine?.fixadas.length ? "Trocar destaques" : "Escolher quais aparecem aqui"}
              </Link>
            )
          )}
        </div>
        {/* Desde 04/12/2026: destaca quando há XP para receber */}
        {aReceber > 0 ? (
          <Link
            href="/conquistas"
            className="rounded-xl bg-neon px-5 py-2.5 text-sm font-extrabold text-neon-escuro shadow-[0_0_20px_rgba(0,255,136,0.35)] transition hover:scale-[1.03] hover:bg-neon-claro"
          >
            Receber XP de {aReceber} {aReceber === 1 ? "conquista" : "conquistas"} →
          </Link>
        ) : (
          <Link href="/conquistas" className="rounded-xl border border-borda-forte px-5 py-2.5 text-sm font-bold text-texto hover:border-neon hover:text-neon">
            Ver conquistas →
          </Link>
        )}
      </div>
      {destaques.length > 0 && <VitrineConquistas conquistas={destaques} />}
      </section>

      {/* Top 5 obras favoritas (08/12/2026, SQL 009) */}
      {u && (
        <section className="rounded-2xl border border-borda bg-painel p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="font-display text-3xl tracking-[0.04em]">Top 5 obras</p>
            <Link href="/configuracoes?aba=vitrine#top-obras" className="rounded-xl border border-borda-forte px-4 py-2 text-sm font-bold text-texto transition hover:border-neon hover:text-neon">
              {vitrine?.obras.length ? "Editar Top 5" : "Montar meu Top 5"}
            </Link>
          </div>
          {vitrine?.obras.length ? (
            <TopObras obras={vitrine.obras} verAdulto />
          ) : (
            <p className="text-sm text-suave">Escolha até 5 obras da sua Minha Lista para quem abrir o seu perfil conhecer o seu gosto.</p>
          )}
        </section>
      )}

      {/* Amigos e pedidos de amizade (04/12/2026) */}
      {/* antes: <PainelAmigos pedidos={pedidos} amigos={amigos} /> */}
      {u && <PainelAmigos pedidos={pedidos} amigos={amigos} xp={xpAmigos} />}

      {/* Personagens favoritos (04/12/2026) */}
      {u && (
        <section className="rounded-2xl border border-borda bg-painel p-6">
          <p className="mb-4 font-display text-3xl tracking-[0.04em]">
            Personagens favoritos <span className="text-xl text-apagado">{favoritos.length}</span>
          </p>
          {favoritos.length > 0 ? (
            <GradePersonagens personagens={favoritos} />
          ) : (
            <p className="text-sm text-suave">Abra um personagem e toque em ❤ Favoritar para ele aparecer aqui.</p>
          )}
        </section>
      )}

      {/* Perfil público (04/12/2026) */}
      {u && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-borda bg-painel p-6">
          <div>
            <p className="font-display text-3xl tracking-[0.04em]">Perfil público</p>
            <p className="mt-1 text-sm text-suave">
              {publico ? "Ligado: quem tiver o link vê o seu perfil, nível, conquistas e lista." : "Desligado: só você vê o seu perfil."}
            </p>
          </div>
          {publico ? (
            <BotaoCopiarLink caminho={`/jogador/${u.id}`} mensagem={mensagemConvite(p.nick, n.nivel, liberadas.length)} />
          ) : (
            <Link href="/configuracoes#perfil-publico" className="rounded-xl border border-borda-forte px-5 py-2.5 text-sm font-bold text-texto hover:border-neon hover:text-neon">
              Ligar em Configurações
            </Link>
          )}
        </section>
      )}

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-borda bg-painel p-6">
        <div>
          <p className="font-display text-3xl tracking-[0.04em]">Como ganhar XP</p>
          <p className="mt-1 text-sm text-suave">
            +{XP.porObra} XP por obra na lista · +{XP.porCompleta} XP quando completa · +{XP.porNota} XP quando dá nota · e mais XP
            ao receber cada conquista
          </p>
        </div>
        <Link href="/minha-lista" className="rounded-xl bg-neon px-5 py-2.5 text-sm font-extrabold text-neon-escuro transition hover:bg-neon-claro hover:scale-[1.03] active:scale-[0.97]">
          Ver minha lista →
        </Link>
      </section>
    </main>
  );
}
