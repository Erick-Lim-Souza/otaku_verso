import { Suspense } from "react";
// import Image from "next/image"; // antes de 05/12/2026
import Image from "@/components/ui/Imagem"; // com plano B quando a imagem falha
import Link from "next/link";
import AparecerAoRolar from "@/components/ui/AparecerAoRolar";
import EpisodiosAnime from "./EpisodiosAnime";
import BotaoLista from "./BotaoLista";
import NotaOtakuverso from "./NotaOtakuverso";
import BotaoCompartilhar from "@/components/comunidade/BotaoCompartilhar";
import ConviteVisitante from "@/components/comunidade/ConviteVisitante";
import { mensagemObra } from "@/lib/compartilhar";
import SecaoComentarios from "@/components/comunidade/SecaoComentarios";
import { tipoDaObra, type ItemDaLista } from "@/lib/lista";
import { formato, generos, limparSinopse, nota, rotaDaMidia } from "@/lib/apis/anilist";
import { linkBibliotecaIsekai } from "@/lib/parceiros";
import { dataBR, FONTE, PAPEL, RELACAO, STATUS, TEMPORADA, type Obra, type ObraRelacionada } from "@/lib/apis/anilist-detalhe";

const titulo2 = "font-display text-[32px] tracking-[0.04em]";
const caixa = "rounded-2xl border border-borda bg-painel p-5";

function CardRelacionado({ obra, rotulo }: { obra: ObraRelacionada; rotulo: string }) {
  return (
    // Antes das animações: className="block overflow-hidden ... transition hover:border-neon/60", div sem overflow-hidden e capa "object-cover"
    <Link
      href={rotaDaMidia(obra)}
      className="card-obra block overflow-hidden rounded-[14px] border border-borda bg-painel"
    >
      <div className="relative aspect-[2/3] overflow-hidden" style={{ backgroundColor: obra.coverImage.color ?? "#173A2A" }}>
        <Image src={obra.coverImage.large} alt={`Capa de ${obra.title.userPreferred}`} fill sizes="160px" className="card-obra-capa object-cover" />
      </div>
      <div className="px-3 py-2.5">
        <p className="truncate font-display text-lg">{obra.title.userPreferred}</p>
        <p className="text-xs text-apagado">{rotulo}</p>
      </div>
    </Link>
  );
}

// export default function DetalheObra({ obra }: { obra: Obra }) { // antes da Minha Lista
export default function DetalheObra({
  obra,
  naLista = null,
  logado = false,
  notaOV = { media: null, total: 0 },
}: {
  obra: Obra;
  naLista?: ItemDaLista | null;
  logado?: boolean;
  notaOV?: { media: number | null; total: number };
}) {
  const ehAnime = obra.type === "ANIME";
  const n = nota(obra.averageScore);
  const rankNota = obra.rankings.find((r) => r.type === "RATED" && r.allTime);
  const rankPop = obra.rankings.find((r) => r.type === "POPULAR" && r.allTime);
  const streaming = obra.externalLinks.filter((l) => l.type === "STREAMING");
  const recomendadas = obra.recommendations.nodes
    .map((r) => r.mediaRecommendation)
    .filter((r): r is ObraRelacionada => r !== null);

  const quantidade = ehAnime
    ? obra.episodes
      ? `${obra.episodes} episódios`
      : null
    : [obra.volumes ? `${obra.volumes} volumes` : null, obra.chapters ? `${obra.chapters} capítulos` : null]
        .filter(Boolean)
        .join(" · ") || null;

  const info: [string, string | null][] = [
    ["Formato", formato(obra.format)],
    ["Status", obra.status ? (STATUS[obra.status] ?? obra.status) : null],
    [ehAnime ? "Episódios" : "Capítulos", ehAnime ? (obra.episodes?.toString() ?? null) : (obra.chapters?.toString() ?? null)],
    ["Volumes", ehAnime ? null : (obra.volumes?.toString() ?? null)],
    ["Duração", ehAnime && obra.duration ? `${obra.duration} min por episódio` : null],
    ["Estúdio", obra.studios.nodes[0]?.name ?? null],
    ["Fonte", obra.source ? (FONTE[obra.source] ?? obra.source) : null],
    ["Temporada", obra.season && obra.seasonYear ? `${TEMPORADA[obra.season]} ${obra.seasonYear}` : null],
    ["Início", dataBR(obra.startDate)],
    ["Título original", obra.title.native],
    ["Título em inglês", obra.title.english],
  ];

  return (
    <>
      {/* Convite para quem chega sem conta (04/12/2026) */}
      <ConviteVisitante texto="Crie seu jogador grátis e salve esta obra na sua lista." />
      <section className="relative overflow-hidden border-b border-borda bg-[#0F2219]">
        {obra.bannerImage && (
          <Image src={obra.bannerImage} alt="" fill priority sizes="100vw" className="object-cover opacity-25" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-fundo via-fundo/70 to-transparent" aria-hidden="true" />

        <div className="relative mx-auto flex max-w-[1440px] flex-wrap items-end gap-10 px-5 py-14 md:px-10">
          <div
            className="relative aspect-[2/3] w-[200px] shrink-0 overflow-hidden rounded-2xl border border-borda-forte shadow-[0_16px_40px_rgba(0,0,0,0.5)] md:w-[240px]"
            style={{ backgroundColor: obra.coverImage.color ?? "#173A2A" }}
          >
            <Image
              src={obra.coverImage.extraLarge}
              alt={`Capa de ${obra.title.userPreferred}`}
              fill
              priority
              sizes="240px"
              className="object-cover"
            />
          </div>

          <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-3.5">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-neon px-2.5 py-1 text-xs font-extrabold text-neon-escuro">
                {ehAnime ? `Anime · ${formato(obra.format)}` : formato(obra.format)}
              </span>
              {(obra.seasonYear || obra.startDate.year || quantidade) && (
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold">
                  {[obra.seasonYear ?? obra.startDate.year, quantidade].filter(Boolean).join(" · ")}
                </span>
              )}
              {obra.status && (
                <span className="rounded-full border border-neon px-2.5 py-1 text-xs font-bold text-neon">
                  {STATUS[obra.status] ?? obra.status}
                </span>
              )}
            </div>

            <h1 className="font-display text-5xl leading-[0.95] md:text-[72px]">{obra.title.userPreferred}</h1>
            <p className="text-sm text-suave">
              {[obra.studios.nodes[0]?.name, generos(obra.genres).join(", ")].filter(Boolean).join(" · ")}
            </p>

            <div className="mt-1.5 flex flex-wrap items-center gap-6">
              {/* Antes da Nota OtakuVerso (04/12/2026), só a nota da AniList, em destaque:
              {n && (
                <div>
                  <span className="font-display text-[40px] text-estrela">★ {n}</span>
                  <span className="text-xs text-apagado"> nota média</span>
                </div>
              )} */}
              <NotaOtakuverso media={notaOV.media} total={notaOV.total} logado={logado} voltar={rotaDaMidia(obra)} />
              {n && (
                <div className="opacity-70">
                  <span className="font-display text-2xl text-estrela">★ {n.replace(".", ",")}</span>
                  <span className="text-xs text-apagado"> AniList</span>
                </div>
              )}
              {(rankNota || rankPop) && (
                <p className="text-[13px] text-suave">
                  {rankNota && (
                    <>
                      <strong className="text-texto">#{rankNota.rank}</strong> no ranking
                    </>
                  )}
                  {rankNota && rankPop && " · "}
                  {rankPop && (
                    <>
                      <strong className="text-texto">#{rankPop.rank}</strong> em popularidade
                    </>
                  )}
                </p>
              )}
            </div>

            {/* Etapa 1b (antes): só o aviso "Adicionar à lista: em breve" ficava aqui.
                Agora: botão de leitura no parceiro (mangá e novel) + o mesmo aviso. */}
            <div className="mt-2 flex flex-wrap items-center gap-3">
              {!ehAnime && (
                <div className="flex flex-col gap-1">
                  <a
                    href={linkBibliotecaIsekai(obra.title.romaji ?? obra.title.userPreferred)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 w-fit items-center rounded-xl bg-neon px-[22px] text-[15px] font-extrabold text-neon-escuro shadow-[0_0_24px_rgba(0,255,136,0.35)] transition hover:scale-[1.03] hover:bg-neon-claro active:scale-[0.97]"
                  >
                    Ler na Biblioteca Isekai ↗
                  </a>
                  <span className="text-xs text-apagado">Abre a busca no site parceiro.</span>
                </div>
              )}
              {/* Antes da Minha Lista:
              <p className="inline-flex w-fit items-center self-start rounded-xl bg-neon/10 px-3.5 py-3 text-[13px] font-extrabold text-neon">
                Adicionar à lista: em breve (Etapa 2, com login)
              </p> */}
              <div className="self-start">
                <BotaoLista
                  obra={{
                    mediaId: obra.id,
                    tipo: tipoDaObra(obra.type, obra.format),
                    titulo: obra.title.userPreferred,
                    capa: obra.coverImage.large,
                    formato: obra.format,
                    total: ehAnime ? obra.episodes : obra.chapters,
                  }}
                  inicial={naLista}
                  logado={logado}
                />
              </div>
              {/* Compartilhar (04/12/2026) */}
              <BotaoCompartilhar
                caminho={rotaDaMidia(obra)}
                titulo={`${obra.title.userPreferred} no OtakuVerso`}
                mensagem={mensagemObra(obra.title.userPreferred, tipoDaObra(obra.type, obra.format))}
                className="self-start"
              />
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto flex max-w-[1440px] flex-wrap items-start gap-10 px-5 py-12 md:px-10">
        <div className="flex min-w-0 flex-[999_1_640px] flex-col gap-12">
          <section>
            <h2 className={`mb-3 ${titulo2}`}>Sinopse</h2>
            <p className="text-base leading-[1.7] text-texto-2">
              {limparSinopse(obra.description, 5000) || "Sinopse ainda não disponível."}
            </p>
            {obra.description && <p className="mt-2 text-xs text-apagado">Sinopse em inglês, fornecida pela AniList.</p>}
          </section>

          {obra.trailer?.site === "youtube" && (
            <section>
              <h2 className={`mb-3 ${titulo2}`}>Trailer</h2>
              <div className="aspect-video overflow-hidden rounded-2xl border border-borda bg-painel">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${obra.trailer.id}`}
                  title={`Trailer de ${obra.title.userPreferred}`}
                  className="h-full w-full"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            </section>
          )}

          {/* Reaproveitado do OtakuVerso antigo: lista de episódios (Jikan), carregada à parte */}
          {ehAnime && obra.idMal && (
            <Suspense fallback={<p className="text-sm text-apagado">Carregando episódios…</p>}>
              <EpisodiosAnime idMal={obra.idMal} />
            </Suspense>
          )}

          {obra.characters.edges.length > 0 && (
            <section>
              <h2 className={`mb-4 ${titulo2}`}>{ehAnime ? "Personagens e dubladores" : "Personagens"}</h2>
              {/* Antes das animações: <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3.5"> */}
              <AparecerAoRolar className="cascata grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3.5">
                {obra.characters.edges.map((c) => {
                  const voz = c.vozBR[0] ?? c.vozJP[0];
                  const idioma = c.vozBR[0] ? "Dublagem BR" : "Original (JP)";
                  return (
                    <div
                      key={c.node.id}
                      className="flex items-center justify-between gap-3 rounded-[14px] border border-borda bg-painel p-3"
                    >
                      <Link href={`/personagens/${c.node.id}`} className="flex min-w-0 items-center gap-2.5 hover:text-neon">
                        <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[10px] bg-[#1F4A3A]">
                          {c.node.image.medium && (
                            <Image src={c.node.image.medium} alt="" fill sizes="48px" className="object-cover" />
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold">{c.node.name.userPreferred}</span>
                          <span className="block text-xs text-apagado">{PAPEL[c.role] ?? c.role}</span>
                        </span>
                      </Link>
                      {ehAnime && voz && (
                        <div className="min-w-0 text-right">
                          <p className="truncate text-sm font-bold">{voz.name.userPreferred}</p>
                          <p className="text-xs text-neon">{idioma}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </AparecerAoRolar>
            </section>
          )}

          {obra.relations.edges.length > 0 && (
            <section>
              <h2 className={`mb-4 ${titulo2}`}>Relacionados</h2>
              {/* Antes das animações: <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-4"> */}
              <AparecerAoRolar className="cascata grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-4">
                {obra.relations.edges.map((r) => (
                  <CardRelacionado
                    key={`${r.relationType}-${r.node.id}`}
                    obra={r.node}
                    rotulo={`${RELACAO[r.relationType] ?? r.relationType} · ${formato(r.node.format)}`}
                  />
                ))}
              </AparecerAoRolar>
            </section>
          )}

          {recomendadas.length > 0 && (
            <section>
              <h2 className={`mb-4 ${titulo2}`}>Recomendados</h2>
              {/* Antes das animações: <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-4"> */}
              <AparecerAoRolar className="cascata grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-4">
                {recomendadas.map((r) => (
                  <CardRelacionado key={r.id} obra={r} rotulo={formato(r.format)} />
                ))}
              </AparecerAoRolar>
            </section>
          )}

          {/* Comentários (04/12/2026) */}
          <Suspense fallback={<p className="text-sm text-apagado">Carregando comentários…</p>}>
            <SecaoComentarios alvoTipo={tipoDaObra(obra.type, obra.format)} alvoId={obra.id} titulo={obra.title.userPreferred} />
          </Suspense>
        </div>

        <aside className="flex flex-[1_1_300px] flex-col gap-5">
          <div className={caixa}>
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

          {streaming.length > 0 && (
            <div className={caixa}>
              <h2 className="mb-3 font-display text-[26px]">{ehAnime ? "Onde ver" : "Onde ler (oficial)"}</h2>
              <ul className="flex flex-col gap-2.5 text-sm">
                {streaming.map((l, i) => (
                  <li key={`${l.site}-${i}`}>
                    <a href={l.url} target="_blank" rel="noopener noreferrer" className="font-bold text-neon hover:text-neon-claro">
                      {l.site} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className={caixa}>
            <h2 className="mb-1.5 font-display text-[26px]">Na comunidade</h2>
            {/* antes: <p className="text-sm text-apagado">Discussões sobre esta obra chegam com a Comunidade.</p> */}
            <p className="text-sm text-apagado">Veja o que os outros fãs acharam e deixe a sua opinião.</p>
            <a href="#comentarios" className="mt-2 inline-block text-sm font-bold text-neon hover:text-neon-claro">
              Ir para os comentários ↓
            </a>
          </div>
        </aside>
      </main>
    </>
  );
}
