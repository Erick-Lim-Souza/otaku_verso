import type { MetadataRoute } from "next";
import { consultar, rotaDaMidia } from "@/lib/apis/anilist";
import { GALAXIAS } from "@/lib/galaxias";
import { SITE_URL } from "@/lib/site";

// Mapa do site para o Google (/sitemap.xml). Lista as páginas fixas, as galáxias
// e as obras e personagens mais populares da AniList. Atualiza uma vez por dia.
export const revalidate = 86400;

const QUERY_SITEMAP = /* GraphQL */ `
  query Sitemap {
    animes: Page(page: 1, perPage: 50) {
      media(type: ANIME, sort: POPULARITY_DESC, isAdult: false) { id type format }
    }
    mangas: Page(page: 1, perPage: 50) {
      media(type: MANGA, format_not: NOVEL, sort: POPULARITY_DESC, isAdult: false) { id type format }
    }
    novels: Page(page: 1, perPage: 50) {
      media(type: MANGA, format: NOVEL, sort: POPULARITY_DESC, isAdult: false) { id type format }
    }
    personagens: Page(page: 1, perPage: 50) {
      characters(sort: FAVOURITES_DESC) { id }
    }
  }
`;

type ItemMidia = { id: number; type: string; format: string | null };
type Lista = { media: ItemMidia[] };

const FIXAS: { rota: string; freq: "daily" | "weekly" | "monthly" | "yearly"; prioridade: number }[] = [
  { rota: "", freq: "daily", prioridade: 1 },
  { rota: "/explorar", freq: "daily", prioridade: 0.8 },
  { rota: "/ranking", freq: "weekly", prioridade: 0.8 },
  { rota: "/comunidade", freq: "daily", prioridade: 0.6 }, // 04/12/2026
  { rota: "/em-breve", freq: "daily", prioridade: 0.7 },
  { rota: "/noticias", freq: "daily", prioridade: 0.7 },
  { rota: "/personagens", freq: "weekly", prioridade: 0.7 },
  { rota: "/galaxias", freq: "weekly", prioridade: 0.7 },
  { rota: "/sobre", freq: "yearly", prioridade: 0.3 },
  { rota: "/termos", freq: "yearly", prioridade: 0.2 },
  { rota: "/privacidade", freq: "yearly", prioridade: 0.2 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const agora = new Date();

  const paginas: MetadataRoute.Sitemap = [
    ...FIXAS.map((p) => ({ url: `${SITE_URL}${p.rota}`, lastModified: agora, changeFrequency: p.freq, priority: p.prioridade })),
    ...GALAXIAS.map((g) => ({
      url: `${SITE_URL}/galaxias/${g.id}`,
      lastModified: agora,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];

  // Se a AniList não responder, o mapa sai só com as páginas fixas (melhor do que dar erro).
  try {
    const d = await consultar<{ animes: Lista; mangas: Lista; novels: Lista; personagens: { characters: { id: number }[] } }>(
      QUERY_SITEMAP,
      {},
    );
    for (const m of [...d.animes.media, ...d.mangas.media, ...d.novels.media]) {
      paginas.push({ url: `${SITE_URL}${rotaDaMidia(m)}`, lastModified: agora, changeFrequency: "weekly", priority: 0.6 });
    }
    for (const c of d.personagens.characters) {
      paginas.push({ url: `${SITE_URL}/personagens/${c.id}`, lastModified: agora, changeFrequency: "monthly", priority: 0.4 });
    }
  } catch (erro) {
    console.error("Sitemap: falha ao buscar obras na AniList:", erro);
  }

  return paginas;
}
