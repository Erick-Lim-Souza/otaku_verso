import { consultar } from "./apis/anilist";
import { noticiasDeVarios, type NoticiaJikan } from "./apis/jikan";

// Notícias = animes em alta na AniList + notícias de cada um no MyAnimeList (via Jikan).
// A Jikan não tem um feed geral de notícias, só por obra.

const QUANTOS_ANIMES = 8;

type AnimeEmAlta = { id: number; idMal: number | null; title: { userPreferred: string } };

export type Noticia = {
  id: number;
  titulo: string;
  resumo: string;
  url: string;
  data: string | null;
  autor: string | null;
  imagem: string | null;
  anime: { id: number; titulo: string };
};

const QUERY = /* GraphQL */ `
  query EmAlta($perPage: Int) {
    Page(page: 1, perPage: $perPage) {
      media(type: ANIME, sort: TRENDING_DESC, isAdult: false) {
        id
        idMal
        title { userPreferred }
      }
    }
  }
`;

export async function buscarNoticias(): Promise<Noticia[]> {
  const data = await consultar<{ Page: { media: AnimeEmAlta[] } }>(QUERY, { perPage: QUANTOS_ANIMES });
  const animes = data.Page.media.filter((a): a is AnimeEmAlta & { idMal: number } => a.idMal != null);

  const porAnime = await noticiasDeVarios(animes.map((a) => a.idMal));

  const lista: Noticia[] = [];
  const vistas = new Set<number>();
  for (const a of animes) {
    for (const n of porAnime.get(a.idMal) ?? ([] as NoticiaJikan[])) {
      if (vistas.has(n.mal_id)) continue; // a mesma notícia pode citar dois animes
      vistas.add(n.mal_id);
      lista.push({
        id: n.mal_id,
        titulo: n.title,
        resumo: n.excerpt ?? "",
        url: n.url,
        data: n.date,
        autor: n.author_username,
        imagem: n.images?.jpg?.image_url ?? null,
        anime: { id: a.id, titulo: a.title.userPreferred },
      });
    }
  }

  // Mais recentes primeiro
  lista.sort((x, y) => (y.data ? Date.parse(y.data) : 0) - (x.data ? Date.parse(x.data) : 0));
  return lista.slice(0, 30);
}
