import type { Metadata } from "next";
// import Image from "next/image"; // antes de 05/12/2026
import Image from "@/components/ui/Imagem"; // com plano B quando a imagem falha
import Link from "next/link";
import { notFound } from "next/navigation";
import Avatar from "@/components/conta/Avatar";
import BarraNivel from "@/components/jogador/BarraNivel";
import GradeConquistas from "@/components/jogador/GradeConquistas";
import { rotaDaMidia } from "@/lib/apis/anilist";
import { sessaoAtual } from "@/lib/auth";
import { podeVerAdulto } from "@/lib/conteudo-adulto";
import { conquistasDoJogador } from "@/lib/conquistas-servidor";
import BotaoAmizade from "@/components/comunidade/BotaoAmizade";
import GradePersonagens from "@/components/comunidade/GradePersonagens";
import { amigosDe, relacaoCom } from "@/lib/amizade-servidor";
import { favoritosDoJogador } from "@/lib/personagens-servidor";
import { nivelDoXp } from "@/lib/jogador";
import { jogadorPorId, listaPublica, perfilEhPublico } from "@/lib/jogador-publico";
import SeloModerador from "@/components/comunidade/SeloModerador"; // 08/12/2026
import { ehModerador } from "@/lib/moderadores";
import { COR_STATUS, nomeStatus } from "@/lib/lista";
import { resumoDaLista } from "@/lib/lista-servidor";
import { OG_BASE } from "@/lib/site";
import CapaPerfil from "@/components/perfil/CapaPerfil";
import TopObras from "@/components/perfil/TopObras";
import VitrineConquistas from "@/components/perfil/VitrineConquistas";
import { conquistasEmDestaque } from "@/lib/vitrine";
import { vitrineDe } from "@/lib/vitrine-servidor";

// Perfil público de um jogador (04/12/2026). Só abre se o dono ligou "Deixar meu perfil público"
// em Configurações; o próprio dono sempre vê, com um aviso quando ainda está privado.
// Fora do Google: é a página de uma pessoa, não precisa aparecer em buscas.
// export const metadata: Metadata = { title: "Jogador", robots: { index: false, follow: false } };
// Desde 04/12/2026: título e descrição convidativos na prévia do link (WhatsApp, Discord...).
// Perfil privado ou inexistente continua com o título genérico (não revela nada).
export async function generateMetadata(props: PageProps<"/jogador/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  const [jogador, publico] = await Promise.all([jogadorPorId(id), perfilEhPublico(id)]);
  if (!jogador || !publico) return { title: "Jogador", robots: { index: false, follow: false } };
  const { nivel } = nivelDoXp((await resumoDaLista(id)).xp);
  const titulo = `${jogador.name} · Nível ${nivel} no OtakuVerso`;
  const descricao = `Veja a lista e as conquistas de ${jogador.name} e crie o seu jogador também.`;
  return {
    title: { absolute: titulo },
    description: descricao,
    robots: { index: false, follow: false },
    openGraph: { ...OG_BASE, title: titulo, description: descricao, url: `/jogador/${id}` },
    twitter: { card: "summary_large_image", title: titulo, description: descricao },
  };
}

const SECOES = [
  { tipo: "ANIME", rotulo: "Animes" },
  { tipo: "MANGA", rotulo: "Mangás" },
  { tipo: "NOVEL", rotulo: "Light Novels" },
] as const;

export default async function Page(props: PageProps<"/jogador/[id]">) {
  const { id } = await props.params;
  const [jogador, publico, sessao] = await Promise.all([jogadorPorId(id), perfilEhPublico(id), sessaoAtual()]);
  const ehDono = sessao?.user.id === id;
  if (!jogador || (!publico && !ehDono)) notFound();

  // antes: resumoDaLista(id) + avaliarConquistas({ ...resumo }) (16 conquistas só da lista)
  // Favoritos, amigos e o botão de amizade (04/12/2026)
  // antes (08/12/2026): sem a vitrine (capa, Top 5 obras e conquistas em destaque)
  const verAdulto = podeVerAdulto(sessao?.user);
  // antes (08/12/2026): sem moderador (selo "Moderador" ao lado do nome)
  const [dados, lista, favoritos, amigos, relacao, vitrine, moderador] = await Promise.all([
    conquistasDoJogador(id),
    // listaPublica(id), // antes de 08/12/2026
    listaPublica(id, 12, verAdulto), // capas +18 só para quem pode ver
    favoritosDoJogador(id, 18),
    amigosDe(id, { limite: 30, soPublicos: true }),
    sessao && !ehDono ? relacaoCom(sessao.user.id, id) : null,
    vitrineDe(id),
    ehModerador(id),
  ]);
  const resumo = dados.estatisticas;
  const n = nivelDoXp(resumo.xp);
  const conquistas = dados.conquistas;
  const liberadas = conquistas.filter((c) => c.liberada);
  const destaques = conquistasEmDestaque(conquistas, vitrine.fixadas);

  return (
    <main className="mx-auto flex max-w-[1100px] flex-col gap-8 px-5 py-12 md:px-10">
      {ehDono && !publico && (
        <p className="rounded-xl border border-estrela/50 bg-estrela/10 px-4 py-3 text-sm text-texto-2">
          Só você está vendo esta página. Para outras pessoas verem, ligue <strong>Deixar meu perfil público</strong> em{" "}
          <Link href="/configuracoes#perfil-publico" className="font-bold text-neon underline">
            Configurações
          </Link>
          .
        </p>
      )}

      <section className="relative overflow-hidden rounded-[20px] border border-borda bg-painel">
        {/* antes (08/12/2026): só o brilho verde <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-neon/10 blur-[90px]" /> */}
        <CapaPerfil capa={vitrine.capa} posicao={vitrine.posicaoCapa} />
        <div className="relative flex flex-wrap items-center gap-6 p-7 md:p-9">
          <Avatar foto={jogador.image} classe={jogador.classe} tamanho={112} moldura={jogador.moldura} />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            {/* antes (08/12/2026): só o <p> JOGADOR · NÍVEL, sem o selo de Moderador */}
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-extrabold tracking-[0.12em] text-neon">JOGADOR · NÍVEL {n.nivel}</p>
              {moderador && <SeloModerador grande />}
            </div>
            <h1 className="truncate font-display text-[48px] leading-none tracking-[0.03em] md:text-[56px]">{jogador.name}</h1>
            <p className="text-sm text-suave">
              {[jogador.raca, jogador.classe].filter(Boolean).join(" · ") || "Sem classe"}
              {jogador.universo ? ` · Universo: ${jogador.universo}` : ""}
            </p>
            <BarraNivel xp={resumo.xp} className="mt-2 max-w-md" />
            <p className="text-xs text-apagado">
              Membro desde {jogador.createdAt.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })} · {resumo.total} obras na lista
            </p>
          </div>
          {/* Amizade (04/12/2026): só aparece para outros jogadores, e só se este perfil é público */}
          {!ehDono && publico && (
            <BotaoAmizade outroId={id} nick={jogador.name} inicial={relacao?.relacao ?? "nenhuma"} amizadeId={relacao?.id ?? null} logado={Boolean(sessao)} />
          )}
        </div>
      </section>

      <section>
        <h2 className="mb-4 font-display text-[32px] tracking-[0.04em]">
          Conquistas <span className="text-xl text-apagado">{liberadas.length}/{conquistas.length}</span>
        </h2>
        {/* Em destaque (08/12/2026): as fixadas pelo jogador, ou as 5 que valem mais XP */}
        {destaques.length > 0 && (
          <div className="mb-5">
            <VitrineConquistas conquistas={destaques} />
          </div>
        )}
        {liberadas.length > 0 ? (
          <GradeConquistas conquistas={liberadas} />
        ) : (
          <p className="text-sm text-suave">Nenhuma conquista liberada ainda.</p>
        )}
      </section>

      {/* Top 5 obras favoritas (08/12/2026, SQL 009) */}
      {vitrine.obras.length > 0 && (
        <section>
          <h2 className="mb-4 font-display text-[32px] tracking-[0.04em]">Top 5 obras</h2>
          <TopObras obras={vitrine.obras} verAdulto={verAdulto} />
        </section>
      )}

      {/* Personagens favoritos e amigos (04/12/2026) */}
      {favoritos.length > 0 && (
        <section>
          <h2 className="mb-4 font-display text-[32px] tracking-[0.04em]">
            Personagens favoritos <span className="text-xl text-apagado">{favoritos.length}</span>
          </h2>
          <GradePersonagens personagens={favoritos} />
        </section>
      )}
      {amigos.length > 0 && (
        <section>
          <h2 className="mb-4 font-display text-[32px] tracking-[0.04em]">
            Amigos <span className="text-xl text-apagado">{amigos.length}</span>
          </h2>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
            {amigos.map((a) => (
              <li key={a.id}>
                <Link href={`/jogador/${a.id}`} className="flex items-center gap-3 rounded-xl border border-borda bg-painel p-3 transition hover:border-neon/60 hover:text-neon">
                  <Avatar foto={a.image} classe={a.classe} tamanho={36} moldura={a.moldura} simples />
                  {/* antes (08/12/2026): só o nome, sem o selo de Moderador */}
                  <span className="flex min-w-0 flex-col items-start gap-0.5">
                    <span className="max-w-full truncate text-sm font-bold">{a.name}</span>
                    {a.moderador && <SeloModerador />}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {SECOES.map((s) =>
        lista[s.tipo].length > 0 ? (
          <section key={s.tipo}>
            <h2 className="mb-4 font-display text-[32px] tracking-[0.04em]">{s.rotulo}</h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-4">
              {lista[s.tipo].map((i) => (
                <Link
                  key={i.id}
                  href={rotaDaMidia({ id: i.mediaId, type: i.tipo === "ANIME" ? "ANIME" : "MANGA", format: i.tipo === "NOVEL" ? "NOVEL" : i.formato })}
                  className="card-obra group block overflow-hidden rounded-[14px] border border-borda bg-painel"
                >
                  <div className="relative aspect-[2/3] overflow-hidden bg-[#173A2A]">
                    {i.capa && <Image src={i.capa} alt={`Capa de ${i.titulo}`} fill sizes="(max-width: 768px) 40vw, 160px" className="card-obra-capa object-cover" />}
                    <span className={`absolute left-2 top-2 rounded-md px-2 py-0.5 text-[11px] font-extrabold ${COR_STATUS[i.status] ?? "bg-white/20"}`}>
                      {nomeStatus(i.status, i.tipo)}
                    </span>
                    {i.nota && <span className="absolute right-2 top-2 rounded-md bg-black/60 px-2 py-0.5 text-xs font-bold text-estrela">★ {i.nota}</span>}
                  </div>
                  <p className="truncate px-3 py-2.5 font-display text-[17px] tracking-[0.02em]">{i.titulo}</p>
                </Link>
              ))}
            </div>
          </section>
        ) : null,
      )}
    </main>
  );
}
