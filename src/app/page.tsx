import type { Metadata } from "next";
// import Image from "next/image"; // usado só pelo hero antigo (agora no CarrosselDestaque)
import Link from "next/link";
import MediaCard from "@/components/cards/MediaCard";
import AparecerAoRolar from "@/components/ui/AparecerAoRolar";
import CarrosselDestaque, { type SlideDestaque } from "@/components/home/CarrosselDestaque";
import { verAdultoNaSessao } from "@/lib/conteudo-adulto";
import { jsonLd, SITE_DESCRICAO, SITE_NOME, SITE_SLOGAN, SITE_URL } from "@/lib/site";
// import { buscarHome, formato, limparSinopse, nota, type DadosHome } from "@/lib/apis/anilist"; // Etapa 1
import { buscarHome, formato, generos, limparSinopse, nota, rotaDaMidia, type DadosHome } from "@/lib/apis/anilist";

// Preparação para o Google: título e descrição vêm do layout (src/lib/site.ts).
export const metadata: Metadata = { alternates: { canonical: "/" } };

// Diz ao Google o nome do site, quem publica e como buscar (caixa de busca nos resultados).
const DADOS_SITE = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#site`,
      url: SITE_URL,
      name: SITE_NOME,
      description: SITE_DESCRICAO,
      inLanguage: "pt-BR",
      publisher: { "@id": `${SITE_URL}/#org` },
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/busca?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#org`,
      name: SITE_NOME,
      url: SITE_URL,
      logo: `${SITE_URL}/icon.svg`,
      slogan: SITE_SLOGAN,
    },
  ],
};

export default async function Home() {
  // Fora do try: ler a sessão deixa a página dinâmica, e o Next precisa ver esse aviso (não pode ser engolido pelo catch)
  const verAdulto = await verAdultoNaSessao();
  let dados: DadosHome | null = null;
  try {
    // dados = await buscarHome(); // antes de 08/12/2026
    dados = await buscarHome(verAdulto); // +18 só para quem pode ver
  } catch (erro) {
    console.error("Falha ao buscar dados da AniList:", erro);
  }

  if (!dados) {
    return (
      <main className="mx-auto max-w-[1440px] px-5 py-24 text-center md:px-10">
        <h1 className="font-display text-5xl">Ops, a AniList não respondeu</h1>
        <p className="mt-3 text-suave">Não foi possível carregar as obras agora. Tente recarregar a página em instantes.</p>
      </main>
    );
  }

  // const destaque = dados.emAlta; // antes do carrossel (hero com uma obra só)

  // Carrossel do topo: os textos são montados aqui e o componente só troca os slides.
  const slides: SlideDestaque[] = dados.destaques.map((m) => {
    const ehAnime = m.type === "ANIME";
    const ano = m.seasonYear ?? m.startDate?.year;
    return {
      id: m.id,
      href: rotaDaMidia(m),
      titulo: m.title.userPreferred,
      banner: m.bannerImage,
      capa: m.coverImage.large,
      nota: nota(m.averageScore),
      rotulo: [ehAnime ? `Anime · ${formato(m.format)}` : formato(m.format), ano].filter(Boolean).join(" · "),
      detalhes: [
        ehAnime ? m.studios.nodes[0]?.name : null,
        ehAnime && m.episodes ? `${m.episodes} episódios` : null,
        generos(m.genres).slice(0, 4).join(", "),
      ]
        .filter(Boolean)
        .join(" · "),
      sinopse: limparSinopse(m.description),
    };
  });

  // Top 5 de cada formato (antes: Top 10 só de animes)
  const tops = [
    { titulo: "Animes", itens: dados.top.animes, verTudo: "/ranking?tipo=anime" },
    { titulo: "Mangás", itens: dados.top.mangas, verTudo: "/ranking?tipo=manga" },
    { titulo: "Light Novels", itens: dados.top.novels, verTudo: "/ranking?tipo=novel" },
  ];

  // Faixas de mangás e light novels em alta (5 capas cada)
  const faixas = [
    { titulo: "Mangás em alta", itens: dados.mangasEmAlta, verTudo: "/explorar?tipo=manga&ordem=tendencia" },
    { titulo: "Light novels em alta", itens: dados.novelsEmAlta, verTudo: "/explorar?tipo=novel&ordem=tendencia" },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(DADOS_SITE)} />
      <CarrosselDestaque slides={slides} />
      {/* O hero antigo (uma obra só) está comentado no fim deste arquivo. */}

      <main className="mx-auto flex max-w-[1440px] flex-col gap-16 px-5 py-12 md:px-10">
        {/* Antes: temporada e "Top 10 de todos os tempos" (só animes) lado a lado. O trecho antigo está no fim do arquivo. */}
        <section>
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h2 className="font-display text-[32px] tracking-[0.04em]">Nesta temporada</h2>
            <Link href="/explorar?tipo=anime&temporada=atual" className="text-sm font-bold text-neon hover:text-neon-claro">
              {dados.temporadaNome} · Ver tudo →
            </Link>
          </div>
          {dados.temporada.length > 0 ? (
            // Antes das animações: <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-5"> ... </div>
            // Agora os cards surgem um depois do outro quando a faixa entra na tela.
            <AparecerAoRolar className="cascata grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-5">
              {dados.temporada.map((m) => (
                <MediaCard key={m.id} midia={m} />
              ))}
            </AparecerAoRolar>
          ) : (
            <p className="text-suave">Nenhuma obra encontrada para esta temporada.</p>
          )}
        </section>

        {faixas.map((f) =>
          f.itens.length > 0 ? (
            <section key={f.titulo}>
              <div className="mb-5 flex items-baseline justify-between gap-4">
                <h2 className="font-display text-[32px] tracking-[0.04em]">{f.titulo}</h2>
                <Link href={f.verTudo} className="text-sm font-bold text-neon hover:text-neon-claro">
                  Ver tudo →
                </Link>
              </div>
              {/* Antes das animações: <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5"> ... </div> */}
              <AparecerAoRolar className="cascata grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
                {f.itens.map((m) => (
                  <MediaCard key={m.id} midia={m} />
                ))}
              </AparecerAoRolar>
            </section>
          ) : null,
        )}

        <section>
          <h2 className="mb-5 font-display text-[32px] tracking-[0.04em]">Top 5 de todos os tempos</h2>
          {/* Antes das animações: <div className="grid gap-6 md:grid-cols-3"> */}
          {/* antes: "cascata grid gap-6 md:grid-cols-3" — no celular a coluna crescia com os títulos longos
              e alargava a página inteira; grid-cols-1 limita a coluna à largura da tela (04/12/2026) */}
          <AparecerAoRolar className="cascata grid grid-cols-1 gap-6 md:grid-cols-3">
            {tops.map((c) => (
              <div key={c.titulo} className="rounded-2xl border border-borda bg-painel p-5">
                <div className="mb-3.5 flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-[26px] tracking-[0.04em]">{c.titulo}</h3>
                  <Link href={c.verTudo} className="text-xs font-bold text-neon hover:text-neon-claro">
                    Ranking →
                  </Link>
                </div>
                <ol className="flex flex-col">
                  {c.itens.map((t, i) => (
                    <li key={t.id} className="flex items-center gap-3 border-t border-borda px-1 py-2.5">
                      {/* antes: i < 3 ? "text-neon" : ... (agora os três primeiros brilham de leve) */}
                      <span className={`w-7 font-display text-2xl ${i < 3 ? "brilho-neon text-neon" : "text-[#5E7A6B]"}`}>{i + 1}</span>
                      <Link href={rotaDaMidia(t)} className="min-w-0 flex-1 truncate text-sm font-semibold hover:text-neon">
                        {t.title.userPreferred}
                      </Link>
                      {nota(t.averageScore) && <span className="text-xs font-bold text-estrela">★ {nota(t.averageScore)}</span>}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </AparecerAoRolar>
        </section>

        {/* Antes das animações: <section className="flex flex-wrap ... text-neon-escuro"> (agora surge ao rolar) */}
        <AparecerAoRolar como="section" className="flex flex-wrap items-center justify-between gap-6 rounded-[20px] bg-neon p-10 text-neon-escuro">
          <div>
            <p className="text-[13px] font-extrabold tracking-[0.12em]">GRÁTIS · CRIE SEU JOGADOR</p>
            <h2 className="mt-1.5 font-display text-[44px] leading-none">Organize suas listas e suba de nível</h2>
            <p className="mt-2 text-[15px] font-semibold">Animes, mangás e light novels num só lugar, com XP e conquistas.</p>
          </div>
          {/* Antes das telas de conta: <p className="rounded-xl border-2 border-neon-escuro px-5 py-3 text-[15px] font-extrabold">Cadastro em breve</p> */}
          <Link
            href="/cadastro"
            className="rounded-xl border-2 border-neon-escuro px-5 py-3 text-[15px] font-extrabold transition hover:scale-[1.03] hover:bg-neon-escuro hover:text-neon active:scale-[0.97]"
          >
            Criar meu jogador →
          </Link>
        </AparecerAoRolar>
      </main>
    </>
  );
}

// ---------------------------------------------------------------------------
// Hero antigo da home (uma obra só, antes do carrossel de 03/12/2026). Ficava no lugar de <CarrosselDestaque />:
//       {destaque && (
//         <section className="relative flex min-h-[520px] items-center overflow-hidden border-b border-borda bg-[#0F2219]">
//           {destaque.bannerImage && (
//             <Image src={destaque.bannerImage} alt="" fill priority sizes="100vw" className="object-cover opacity-30" />
//           )}
//           <div className="absolute inset-0 bg-gradient-to-r from-fundo via-fundo/85 to-transparent" aria-hidden="true" />
// 
//           <div className="relative mx-auto flex w-full max-w-[1440px] items-center gap-10 px-5 py-12 md:px-10">
//             <div className="flex max-w-[620px] flex-col gap-[18px]">
//               <div className="flex flex-wrap gap-2">
//                 <span className="rounded-full bg-neon px-2.5 py-1 text-xs font-extrabold text-neon-escuro">EM ALTA</span>
//                 {nota(destaque.averageScore) && (
//                   <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold">★ {nota(destaque.averageScore)}</span>
//                 )}
//                 <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold">
//                   Anime · {formato(destaque.format)}
//                   {destaque.seasonYear ? ` · ${destaque.seasonYear}` : ""}
//                 </span>
//               </div>
//               <h1 className="font-display text-5xl leading-[0.95] tracking-[0.02em] md:text-[76px]">
//                 {destaque.title.userPreferred}
//               </h1>
//               <p className="text-sm text-suave">
//                 {[
//                   destaque.studios.nodes[0]?.name,
//                   destaque.episodes ? `${destaque.episodes} episódios` : null,
//                   // destaque.genres.slice(0, 4).join(", "), // Etapa 1 (gêneros em inglês)
//                   generos(destaque.genres).slice(0, 4).join(", "),
//                 ]
//                   .filter(Boolean)
//                   .join(" · ")}
//               </p>
//               <p className="text-base leading-relaxed text-texto-2">{limparSinopse(destaque.description)}</p>
//               {/* Etapa 1b: botão para a página de detalhe */}
//               <Link
//                 href={rotaDaMidia(destaque)}
//                 className="mt-1.5 inline-flex h-12 w-fit items-center rounded-xl bg-neon px-[22px] text-[15px] font-extrabold text-neon-escuro shadow-[0_0_24px_rgba(0,255,136,0.35)] hover:bg-neon-claro"
//               >
//                 Ver detalhes
//               </Link>
//             </div>
// 
//             <div className="relative ml-auto hidden aspect-[2/3] w-[300px] shrink-0 overflow-hidden rounded-2xl border border-[#23573E] lg:block">
//               <Image
//                 src={destaque.coverImage.large}
//                 alt={`Capa de ${destaque.title.userPreferred}`}
//                 fill
//                 sizes="300px"
//                 className="object-cover"
//               />
//             </div>
//           </div>
//         </section>
//       )}

// ---------------------------------------------------------------------------
// Temporada + Top 10 (só animes) lado a lado, antes da home com mangás e novels (03/12/2026):
//         <section className="flex flex-wrap items-start gap-8">
//           <div className="min-w-0 flex-[999_1_640px]">
//             <div className="mb-5 flex items-baseline justify-between gap-4">
//               <h2 className="font-display text-[32px] tracking-[0.04em]">Nesta temporada</h2>
//               {/* Etapa 1: <span className="text-sm font-bold text-apagado">{dados.temporadaNome}</span> */}
//               <Link href="/explorar?tipo=anime&temporada=atual" className="text-sm font-bold text-neon hover:text-neon-claro">
//                 {dados.temporadaNome} · Ver tudo →
//               </Link>
//             </div>
//             {dados.temporada.length > 0 ? (
//               <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-5">
//                 {dados.temporada.map((m) => (
//                   <MediaCard key={m.id} midia={m} />
//                 ))}
//               </div>
//             ) : (
//               <p className="text-suave">Nenhuma obra encontrada para esta temporada.</p>
//             )}
//           </div>
// 
//           <aside className="flex-[1_1_320px] rounded-2xl border border-borda bg-painel p-5">
//             <h2 className="mb-3.5 font-display text-[28px] tracking-[0.04em]">Top 10 de todos os tempos</h2>
//             <ol className="flex flex-col">
//               {dados.top.map((t, i) => (
//                 <li key={t.id} className="flex items-center gap-3 border-t border-borda px-1 py-2.5">
//                   <span className={`w-7 font-display text-2xl ${i < 3 ? "text-neon" : "text-[#5E7A6B]"}`}>{i + 1}</span>
//                   {/* Etapa 1: <span className="min-w-0 flex-1 truncate text-sm font-semibold">{t.title.userPreferred}</span> */}
//                   <Link href={`/anime/${t.id}`} className="min-w-0 flex-1 truncate text-sm font-semibold hover:text-neon">
//                     {t.title.userPreferred}
//                   </Link>
//                   {nota(t.averageScore) && (
//                     <span className="text-xs font-bold text-estrela">★ {nota(t.averageScore)}</span>
//                   )}
//                 </li>
//               ))}
//             </ol>
//           </aside>
//         </section>
