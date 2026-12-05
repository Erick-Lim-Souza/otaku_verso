import type { Metadata } from "next";
import Link from "next/link";
import ConviteVisitante from "@/components/comunidade/ConviteVisitante";
import { TextoComSpoiler } from "@/components/comunidade/Comentarios";
import Avatar from "@/components/conta/Avatar";
import AvisoSemBanco from "@/components/conta/AvisoSemBanco";
import { sessaoAtual } from "@/lib/auth";
import { rotaDoAlvo } from "@/lib/comentarios";
import {
  buscarJogadores,
  classificacao,
  comentariosRecentes,
  minhaPosicao,
  novosJogadores,
  type JogadorCard,
} from "@/lib/comunidade-servidor";
import { bancoConfigurado } from "@/lib/db";
import { perfilEhPublico } from "@/lib/jogador-publico";
import { haQuanto } from "@/lib/tempo";

export const metadata: Metadata = {
  title: "Comunidade",
  description: "Ranking dos 100 melhores jogadores do OtakuVerso, busca de jogadores e os comentários mais recentes.",
  alternates: { canonical: "/comunidade" },
};

// Página Comunidade (04/12/2026): busca de jogadores, Top 100, destaques e comentários recentes.
// O fórum fica para depois. Só aparecem jogadores com perfil público.

const titulo2 = "font-display text-[32px] leading-none tracking-[0.04em]";
const fmt = (n: number) => n.toLocaleString("pt-BR");
const MEDALHA = ["🥇", "🥈", "🥉"];

function CartaoJogador({ j, detalhe }: { j: JogadorCard; detalhe?: string }) {
  return (
    <Link
      href={`/jogador/${j.id}`}
      className="flex min-w-0 items-center gap-3 rounded-2xl border border-borda bg-painel p-3 transition hover:-translate-y-0.5 hover:border-neon/60"
    >
      <Avatar foto={j.foto} classe={j.classe} tamanho={44} moldura={j.moldura} simples />
      <span className="min-w-0">
        <span className="block truncate font-bold">{j.nome}</span>
        <span className="block text-xs text-apagado">
          Nível {j.nivel}
          {j.classe ? ` · ${j.classe}` : ""}
          {detalhe ? ` · ${detalhe}` : ""}
        </span>
      </span>
    </Link>
  );
}

export default async function Page(props: PageProps<"/comunidade">) {
  const sp = await props.searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim() ?? "";
  const sessao = await sessaoAtual();

  const [rank, novos, comentarios, resultados, meuPublico] = await Promise.all([
    classificacao(),
    novosJogadores(),
    comentariosRecentes(),
    q ? buscarJogadores(q) : Promise.resolve(null),
    sessao ? perfilEhPublico(sessao.user.id) : Promise.resolve(false),
  ]);
  const eu = sessao && meuPublico ? minhaPosicao(rank, sessao.user.id) : null;
  const podio = rank.top.slice(0, 3);
  const resto = rank.top.slice(3);

  return (
    <>
      <ConviteVisitante texto="Crie seu jogador grátis, ganhe XP e entre no ranking da Comunidade." />
      <main className="mx-auto flex max-w-[1100px] flex-col gap-10 px-5 py-12 md:px-10">
        {!bancoConfigurado && <AvisoSemBanco />}
        <header className="flex flex-col gap-2">
          <p className="text-xs font-extrabold tracking-[0.12em] text-neon">JOGADORES</p>
          <h1 className="font-display text-[52px] leading-none tracking-[0.03em]">Comunidade</h1>
          <p className="text-sm text-suave">Encontre outros jogadores, veja quem está no topo e o que a galera anda comentando.</p>
        </header>

        {/* Perfil privado: convite para aparecer */}
        {sessao && !meuPublico && (
          <p className="rounded-xl border border-estrela/50 bg-estrela/10 px-4 py-3 text-sm text-texto-2">
            Seu perfil está privado. Deixe público para outros jogadores te encontrarem e para entrar no ranking:{" "}
            <Link href="/configuracoes#perfil-publico" className="font-bold text-neon underline">
              ligar em Configurações
            </Link>
            .
          </p>
        )}

        {/* Busca */}
        <section id="buscar" aria-labelledby="buscar-titulo" className="scroll-mt-24">
          <h2 id="buscar-titulo" className={`mb-3 ${titulo2}`}>
            Encontrar jogadores
          </h2>
          <form action="/comunidade#buscar" method="get" role="search" className="flex gap-2">
            <label htmlFor="busca-jogador" className="sr-only">
              Nick ou e-mail completo
            </label>
            <input
              id="busca-jogador"
              name="q"
              type="search"
              defaultValue={q}
              minLength={2}
              maxLength={100}
              placeholder="Nick ou e-mail completo"
              autoComplete="off"
              className="h-12 min-w-0 flex-1 rounded-xl border border-borda bg-fundo-escuro px-4 text-sm text-texto outline-none transition placeholder:text-apagado focus:border-neon"
            />
            <button type="submit" className="h-12 rounded-xl bg-neon px-5 text-sm font-extrabold text-neon-escuro transition hover:bg-neon-claro active:scale-[0.97]">
              Buscar
            </button>
          </form>
          <p className="mt-2 text-xs text-apagado">Pelo e-mail, só aparece quem você digitar completo. O e-mail nunca é mostrado.</p>
          {resultados && (
            <div className="mt-4" aria-live="polite">
              {q.length < 2 ? (
                <p className="text-sm text-suave">Digite pelo menos 2 letras.</p>
              ) : resultados.length === 0 ? (
                <p className="text-sm text-suave">Nenhum jogador com perfil público encontrado para “{q}”.</p>
              ) : (
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {resultados.map((j) => (
                    <li key={j.id}>
                      <CartaoJogador j={j} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>

        {/* Top 100 */}
        <section id="ranking" aria-labelledby="ranking-titulo" className="scroll-mt-24">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="ranking-titulo" className={titulo2}>
              Top 100 jogadores
            </h2>
            <p className="text-xs text-apagado">Por XP total · atualizado a cada 10 minutos</p>
          </div>

          {rank.top.length === 0 ? (
            <p className="text-sm text-suave">O ranking aparece assim que os jogadores deixarem o perfil público.</p>
          ) : (
            <>
              {/* Pódio: no computador fica 2º, 1º, 3º */}
              <ol className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3 md:items-end">
                {podio.map((j, i) => (
                  <li key={j.id} className={i === 0 ? "md:order-2" : i === 1 ? "md:order-1" : "md:order-3"}>
                    <Link
                      href={`/jogador/${j.id}`}
                      className={`relative flex items-center gap-4 overflow-hidden rounded-2xl border p-4 transition hover:-translate-y-1 md:flex-col md:text-center ${
                        i === 0
                          ? "border-estrela/70 bg-estrela/10 shadow-[0_0_30px_rgba(255,200,0,0.25)] md:py-8"
                          : "border-neon/50 bg-neon/5 shadow-[0_0_20px_rgba(0,255,136,0.15)] md:py-6"
                      }`}
                    >
                      <span aria-hidden="true" className="text-4xl">
                        {MEDALHA[i]}
                      </span>
                      <Avatar foto={j.foto} classe={j.classe} tamanho={i === 0 ? 88 : 72} moldura={j.moldura} />
                      <span className="min-w-0">
                        <span className="sr-only">{i + 1}º lugar: </span>
                        <span className={`block truncate font-display text-[26px] leading-tight tracking-[0.03em] ${i === 0 ? "text-estrela" : "text-neon"}`}>{j.nome}</span>
                        <span className="block text-xs font-bold text-suave">
                          Nível {j.nivel} · {fmt(j.xp)} XP · {j.conquistas} {j.conquistas === 1 ? "conquista" : "conquistas"}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>

              {resto.length > 0 && (
                <ol start={4} className="flex flex-col overflow-hidden rounded-2xl border border-borda bg-painel">
                  {resto.map((j, i) => {
                    const souEu = sessao?.user.id === j.id;
                    return (
                      <li key={j.id} className={`border-b border-borda last:border-b-0 ${souEu ? "bg-neon/10" : ""}`}>
                        <Link href={`/jogador/${j.id}`} className="flex items-center gap-3 px-3 py-2.5 transition hover:bg-white/5 sm:px-4">
                          <span className="w-9 shrink-0 text-right font-display text-xl text-apagado">{i + 4}</span>
                          <Avatar foto={j.foto} classe={j.classe} tamanho={36} moldura={j.moldura} simples />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-bold">
                              {j.nome}
                              {souEu && <span className="ml-1 text-neon">(você)</span>}
                            </span>
                            <span className="block text-xs text-apagado">
                              Nível {j.nivel} · {j.conquistas} {j.conquistas === 1 ? "conquista" : "conquistas"}
                            </span>
                          </span>
                          <span className="shrink-0 text-sm font-extrabold text-neon">{fmt(j.xp)} XP</span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              )}
            </>
          )}

          {/* Sua posição: fica presa embaixo enquanto rola o ranking (acima da barra do celular) */}
          {sessao && (
            <div className="sticky bottom-[calc(76px+env(safe-area-inset-bottom))] z-20 mt-4 md:bottom-4">
              {eu ? (
                <p className="rounded-xl border border-neon bg-fundo/95 px-4 py-3 text-sm shadow-[0_0_24px_rgba(0,255,136,0.25)] backdrop-blur">
                  <strong className="text-neon">Você está em #{eu.posicao}</strong> de {fmt(eu.total)} · {fmt(eu.xp)} XP
                  {eu.posicao > 1 ? (
                    <span className="text-suave"> · faltam {fmt(eu.faltam)} XP para passar o #{eu.posicao - 1}</span>
                  ) : (
                    <span className="text-estrela"> · você é o número 1! 👑</span>
                  )}
                </p>
              ) : meuPublico ? (
                <p className="rounded-xl border border-borda bg-fundo/95 px-4 py-3 text-sm text-suave backdrop-blur">
                  Sua posição aparece aqui em até 10 minutos.
                </p>
              ) : (
                <p className="rounded-xl border border-estrela/60 bg-fundo/95 px-4 py-3 text-sm text-texto-2 backdrop-blur">
                  Deixe o perfil público para entrar no ranking.{" "}
                  <Link href="/configuracoes#perfil-publico" className="font-bold text-neon underline">
                    Ligar agora
                  </Link>
                </p>
              )}
            </div>
          )}
        </section>

        {/* Destaques */}
        {(novos.length > 0 || rank.maisConquistas.length > 0) && (
          <div className="grid gap-8 md:grid-cols-2">
            {novos.length > 0 && (
              <section aria-labelledby="novos-titulo">
                <h2 id="novos-titulo" className={`mb-3 ${titulo2}`}>
                  Novos no multiverso
                </h2>
                <ul className="flex flex-col gap-2">
                  {novos.map((j) => (
                    <li key={j.id}>
                      <CartaoJogador j={j} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {rank.maisConquistas.length > 0 && (
              <section aria-labelledby="conquistas-titulo">
                <h2 id="conquistas-titulo" className={`mb-3 ${titulo2}`}>
                  Mais conquistas
                </h2>
                <ul className="flex flex-col gap-2">
                  {rank.maisConquistas.map((j) => (
                    <li key={j.id}>
                      <CartaoJogador j={j} detalhe={`🏆 ${j.conquistas}`} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        {/* Comentários recentes */}
        <section aria-labelledby="recentes-titulo">
          <h2 id="recentes-titulo" className={`mb-3 ${titulo2}`}>
            Comentários recentes
          </h2>
          {comentarios.length === 0 ? (
            <p className="text-sm text-suave">Ninguém comentou ainda. Abra um anime ou personagem e seja o primeiro!</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {comentarios.map((c) => (
                <li key={c.id} className="flex gap-3 rounded-2xl border border-borda bg-painel p-4">
                  <Link href={`/jogador/${c.autor.id}`} className="shrink-0" aria-label={`Perfil de ${c.autor.nome}`}>
                    <Avatar foto={c.autor.foto} classe={c.autor.classe} tamanho={40} moldura={c.autor.moldura} simples />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <p className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                      <Link href={`/jogador/${c.autor.id}`} className="truncate text-sm font-extrabold hover:text-neon">
                        {c.autor.nome}
                      </Link>
                      <span className="rounded-md bg-neon/15 px-1.5 py-0.5 text-[10px] font-extrabold tracking-[0.06em] text-neon">NÍV. {c.autor.nivel}</span>
                      <span className="text-apagado">
                        em{" "}
                        <Link href={`${rotaDoAlvo(c.alvoTipo, c.alvoId)}#comentarios`} className="font-bold text-texto-2 hover:text-neon">
                          {c.alvoNome}
                        </Link>{" "}
                        · {haQuanto(c.criadoEm)}
                      </span>
                    </p>
                    <TextoComSpoiler texto={c.texto} spoiler={c.spoiler} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
