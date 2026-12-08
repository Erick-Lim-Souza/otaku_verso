import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DetalheObra from "@/components/obra/DetalheObra";
import BloqueioAdulto from "@/components/obra/BloqueioAdulto";
import { podeVerAdulto, verAdultoNaSessao } from "@/lib/conteudo-adulto";
// import { buscarObra } from "@/lib/apis/anilist-detalhe"; // antes do SEO
// import { buscarObra, type Obra } from "@/lib/apis/anilist-detalhe"; // antes do filtro +18
import { buscarObra, semRelacionadasAdultas, type Obra } from "@/lib/apis/anilist-detalhe";
import { limparSinopse, rotaDaMidia } from "@/lib/apis/anilist";
import { jsonLd, OG_BASE, resumir, SITE_URL } from "@/lib/site";
import { sessaoAtual } from "@/lib/auth";
import type { ItemDaLista } from "@/lib/lista";
// import { itemDaObra } from "@/lib/lista-servidor"; // antes da Nota OtakuVerso
import { itemDaObra, notaOtakuverso } from "@/lib/lista-servidor";

// Lógica comum das rotas /anime/[id], /manga/[id] e /novel/[id].

type Tipo = "ANIME" | "MANGA";

function lerId(id: string): number | null {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export async function metadadosObra(id: string, tipo: Tipo): Promise<Metadata> {
  const n = lerId(id);
  const obra = n ? await buscarObra(n, tipo) : null;
  // return { title: obra ? `${obra.title.userPreferred} · OtakuVerso` : "Obra não encontrada · OtakuVerso" }; // antes do template
  if (!obra) return { title: "Obra não encontrada" };
  // 08/12/2026: obra +18 não mostra título, sinopse nem capa na prévia e fica fora do Google
  if (obra.isAdult && !(await verAdultoNaSessao())) {
    return { title: "Conteúdo +18", robots: { index: false, follow: false } };
  }
  const titulo = obra.title.userPreferred;
  const sinopse = limparSinopse(obra.description, 400);
  const tipoNome = obra.type === "ANIME" ? "anime" : obra.format === "NOVEL" ? "light novel" : "mangá";
  return {
    title: titulo,
    description: sinopse ? resumir(sinopse) : `${titulo}: sinopse, personagens, onde ver e obras relacionadas deste ${tipoNome}.`,
    alternates: { canonical: rotaDaMidia(obra) },
    openGraph: {
      ...OG_BASE,
      images: [obra.bannerImage ?? obra.coverImage.extraLarge],
    },
  };
}

/** Dados estruturados (JSON-LD) da obra para o Google. Sem nota agregada, de propósito. */
function dadosEstruturados(obra: Obra) {
  const tipoSchema = obra.type === "MANGA" ? "Book" : obra.format === "MOVIE" ? "Movie" : "TVSeries";
  const ano = obra.startDate.year;
  return {
    "@context": "https://schema.org",
    "@type": tipoSchema,
    name: obra.title.userPreferred,
    alternateName: [obra.title.english, obra.title.romaji, obra.title.native].filter(
      (t): t is string => !!t && t !== obra.title.userPreferred,
    ),
    url: `${SITE_URL}${rotaDaMidia(obra)}`,
    image: obra.coverImage.extraLarge,
    description: limparSinopse(obra.description, 500) || undefined,
    genre: obra.genres,
    ...(ano ? { datePublished: String(ano) } : {}),
    ...(obra.type === "MANGA" ? { bookFormat: "GraphicNovel" } : {}),
  };
}

export async function PaginaObra({ id, tipo }: { id: string; tipo: Tipo }) {
  const n = lerId(id);
  if (!n) notFound();
  // const obra = await buscarObra(n, tipo); // antes do filtro +18
  const obraCompleta = await buscarObra(n, tipo);
  if (!obraCompleta) notFound();

  // Minha Lista: quem está logado vê se a obra já está na lista
  const sessao = await sessaoAtual();

  // 08/12/2026: conteúdo +18. Quem não pode ver recebe o aviso no lugar da página,
  // e as relacionadas/recomendadas +18 saem da lista antes de ir para a tela.
  const verAdulto = podeVerAdulto(sessao?.user);
  if (obraCompleta.isAdult && !verAdulto) {
    return <BloqueioAdulto logado={!!sessao} voltar={rotaDaMidia(obraCompleta)} />;
  }
  const obra = semRelacionadasAdultas(obraCompleta, verAdulto);
  let naLista: ItemDaLista | null = null;
  if (sessao) {
    try {
      naLista = await itemDaObra(sessao.user.id, obra.id);
    } catch (erro) {
      console.error("Falha ao ler a lista:", erro);
    }
  }

  // Nota OtakuVerso: média das notas dos jogadores (a nota da AniList continua à parte)
  let notaOV: { media: number | null; total: number } = { media: null, total: 0 };
  try {
    notaOV = await notaOtakuverso(obra.id);
  } catch (erro) {
    console.error("Falha ao calcular a Nota OtakuVerso:", erro);
  }

  // return <DetalheObra obra={obra} />; // antes dos dados estruturados
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(dadosEstruturados(obra))} />
      {/* <DetalheObra obra={obra} /> antes da Minha Lista */}
      {/* <DetalheObra obra={obra} naLista={naLista} logado={!!sessao} /> antes da Nota OtakuVerso */}
      <DetalheObra obra={obra} naLista={naLista} logado={!!sessao} notaOV={notaOV} />
    </>
  );
}
