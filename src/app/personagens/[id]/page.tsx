// import Image from "next/image"; // antes de 05/12/2026
import Image from "@/components/ui/Imagem"; // com plano B quando a imagem falha
import SeloNaLista from "@/components/lista/SeloNaLista"; // selo "está na sua lista" (05/12/2026)
import Link from "next/link";
import { notFound } from "next/navigation";
import { formato, rotaDaMidia } from "@/lib/apis/anilist";
import { PAPEL } from "@/lib/apis/anilist-detalhe";
import {
  aniversario,
  buscarPersonagem,
  dubladores,
  GENERO_PERSONAGEM,
  limparBio,
  semObrasAdultas,
} from "@/lib/apis/anilist-personagens";
import { OG_BASE, resumir } from "@/lib/site";
import AcoesPersonagem from "@/components/comunidade/AcoesPersonagem";
import BotaoCompartilhar from "@/components/comunidade/BotaoCompartilhar";
import ConviteVisitante from "@/components/comunidade/ConviteVisitante";
import { sessaoAtual } from "@/lib/auth";
import { podeVerAdulto } from "@/lib/conteudo-adulto";
import { mensagemPersonagem } from "@/lib/compartilhar";
import { meuPersonagem, notaDosFas } from "@/lib/personagens-servidor";
import { Suspense } from "react";
import SecaoComentarios from "@/components/comunidade/SecaoComentarios";

function lerId(id: string) {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export async function generateMetadata(props: PageProps<"/personagens/[id]">) {
  const id = lerId((await props.params).id);
  const p = id ? await buscarPersonagem(id) : null;
  // return { title: p ? `${p.name.userPreferred} · OtakuVerso` : "Personagem não encontrado · OtakuVerso" }; // antes do template
  if (!p || !id) return { title: "Personagem não encontrado" };
  const bio = p.description ? resumir(limparBio(p.description)) : "";
  return {
    title: p.name.userPreferred,
    description: bio || `${p.name.userPreferred}: perfil, dubladores e obras em que aparece.`,
    alternates: { canonical: `/personagens/${id}` },
    openGraph: { ...OG_BASE, type: "profile", images: p.image.large ? [p.image.large] : undefined },
  };
}

const titulo2 = "font-display text-[32px] tracking-[0.04em]";

export default async function Page(props: PageProps<"/personagens/[id]">) {
  const id = lerId((await props.params).id);
  if (!id) notFound();
  // const p = await buscarPersonagem(id); // antes do filtro +18
  const completo = await buscarPersonagem(id);
  if (!completo) notFound();
  // Favoritos, estrelas e Nota dos fãs (04/12/2026)
  const sessao = await sessaoAtual();
  // 08/12/2026: obras +18 saem da lista para quem não pode ver
  const p = semObrasAdultas(completo, podeVerAdulto(sessao?.user));
  const [meu, fas] = await Promise.all([sessao ? meuPersonagem(sessao.user.id, id) : null, notaDosFas(id)]);

  const bio = limparBio(p.description);
  const vozes = dubladores(p);
  const info: [string, string | null][] = [
    ["Nome completo", p.name.full],
    ["Nome original", p.name.native],
    ["Outros nomes", p.name.alternative.filter(Boolean).join(", ") || null],
    ["Gênero", p.gender ? (GENERO_PERSONAGEM[p.gender] ?? p.gender) : null],
    ["Idade", p.age],
    ["Aniversário", aniversario(p.dateOfBirth)],
    ["Tipo sanguíneo", p.bloodType],
    ["Favoritos", p.favourites != null ? p.favourites.toLocaleString("pt-BR") : null],
  ];

  return (
    <>
      {/* Convite para quem chega sem conta (04/12/2026) */}
      <ConviteVisitante texto="Crie seu jogador grátis e favorite este personagem." />
    <main className="mx-auto flex max-w-[1440px] flex-wrap items-start gap-10 px-5 py-12 md:px-10">
      <aside className="flex w-full flex-col gap-5 md:w-[300px]">
        <div className="relative mx-auto aspect-[2/3] w-[240px] overflow-hidden rounded-2xl border border-borda-forte bg-[#173A2A] md:w-full">
          {p.image.large && (
            <Image src={p.image.large} alt={`Imagem de ${p.name.userPreferred}`} fill priority sizes="300px" className="object-cover" />
          )}
        </div>
        <div className="rounded-2xl border border-borda bg-painel p-5">
          <h2 className="mb-3 font-display text-[26px]">Informações</h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-sm">
            {info
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-apagado">{k}</dt>
                  <dd className="min-w-0 break-words">{v}</dd>
                </div>
              ))}
          </dl>
        </div>
      </aside>

      <div className="flex min-w-0 flex-[1_1_560px] flex-col gap-12">
        <div>
          <p className="text-xs font-extrabold tracking-[0.12em] text-neon">PERSONAGEM</p>
          <h1 className="mt-1 font-display text-5xl leading-[0.95] md:text-[72px]">{p.name.userPreferred}</h1>
          {p.name.native && <p className="mt-2 text-suave">{p.name.native}</p>}
        </div>

        {/* Favoritar, estrelas e compartilhar (04/12/2026) */}
        <div className="flex flex-col gap-3">
          <AcoesPersonagem personagemId={id} nome={p.name.userPreferred} inicial={meu} fas={fas} logado={Boolean(sessao)} />
          <BotaoCompartilhar
            caminho={`/personagens/${id}`}
            titulo={`${p.name.userPreferred} no OtakuVerso`}
            mensagem={mensagemPersonagem(p.name.userPreferred)}
          />
        </div>

        <section>
          <h2 className={`mb-3 ${titulo2}`}>Sobre</h2>
          {bio ? (
            <>
              <p className="whitespace-pre-line text-base leading-[1.7] text-texto-2">{bio}</p>
              <p className="mt-2 text-xs text-apagado">Texto em inglês, fornecido pela AniList. Spoilers foram removidos.</p>
            </>
          ) : (
            <p className="text-suave">Ainda não há descrição deste personagem.</p>
          )}
        </section>

        {(vozes.br.length > 0 || vozes.jp.length > 0) && (
          <section>
            <h2 className={`mb-4 ${titulo2}`}>Dubladores</h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3.5">
              {[...vozes.br.map((v) => ({ v, idioma: "Dublagem BR" })), ...vozes.jp.map((v) => ({ v, idioma: "Original (JP)" }))].map(
                ({ v, idioma }) => (
                  <div key={`${idioma}-${v.id}`} className="flex items-center gap-3 rounded-[14px] border border-borda bg-painel p-3">
                    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[10px] bg-[#1F4A3A]">
                      {v.image.medium && <Image src={v.image.medium} alt="" fill sizes="48px" className="object-cover" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold">{v.name.userPreferred}</span>
                      <span className="block text-xs text-neon">{idioma}</span>
                    </span>
                  </div>
                ),
              )}
            </div>
          </section>
        )}

        {p.media.edges.length > 0 && (
          <section>
            <h2 className={`mb-4 ${titulo2}`}>Aparece em</h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-4">
              {p.media.edges.map((e) => (
                <Link
                  key={e.node.id}
                  href={rotaDaMidia(e.node)}
                  className="block overflow-hidden rounded-[14px] border border-borda bg-painel transition hover:border-neon/60"
                >
                  <div className="relative aspect-[2/3]" style={{ backgroundColor: e.node.coverImage.color ?? "#173A2A" }}>
                    <Image src={e.node.coverImage.large} alt={`Capa de ${e.node.title.userPreferred}`} fill sizes="160px" className="object-cover" />
                    <SeloNaLista mediaId={e.node.id} />
                  </div>
                  <div className="px-3 py-2.5">
                    <p className="truncate font-display text-lg">{e.node.title.userPreferred}</p>
                    <p className="text-xs text-apagado">
                      {[formato(e.node.format), e.node.seasonYear ?? e.node.startDate.year, PAPEL[e.characterRole]]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
        {/* Comentários (04/12/2026) */}
        <Suspense fallback={<p className="text-sm text-apagado">Carregando comentários…</p>}>
          <SecaoComentarios alvoTipo="PERSONAGEM" alvoId={id} titulo={p.name.userPreferred} />
        </Suspense>
      </div>
    </main>
    </>
  );
}
