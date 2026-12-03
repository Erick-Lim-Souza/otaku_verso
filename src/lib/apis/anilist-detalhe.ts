import { cache } from "react";
import { consultar, ErroAniList } from "./anilist";

// Consulta da página de detalhe (anime, mangá e light novel).

type Pessoa = { id: number; name: { userPreferred: string }; image: { medium: string | null } };

export type ObraRelacionada = {
  id: number;
  type: "ANIME" | "MANGA";
  format: string | null;
  title: { userPreferred: string };
  coverImage: { large: string; color: string | null };
};

export type Obra = {
  id: number;
  idMal: number | null; // id no MyAnimeList, usado para buscar episódios na Jikan
  type: "ANIME" | "MANGA";
  format: string | null;
  status: string | null;
  title: { userPreferred: string; romaji: string | null; english: string | null; native: string | null };
  coverImage: { extraLarge: string; large: string; color: string | null };
  bannerImage: string | null;
  averageScore: number | null;
  popularity: number | null;
  rankings: { rank: number; type: "RATED" | "POPULAR"; allTime: boolean | null }[];
  season: string | null;
  seasonYear: number | null;
  startDate: { year: number | null; month: number | null; day: number | null };
  episodes: number | null;
  duration: number | null;
  chapters: number | null;
  volumes: number | null;
  source: string | null;
  genres: string[];
  description: string | null;
  studios: { nodes: { name: string }[] };
  trailer: { id: string; site: string } | null;
  externalLinks: { url: string; site: string; type: string | null }[];
  characters: {
    edges: {
      role: string;
      node: Pessoa;
      vozJP: Pessoa[];
      vozBR: Pessoa[];
    }[];
  };
  relations: { edges: { relationType: string; node: ObraRelacionada }[] };
  recommendations: { nodes: { mediaRecommendation: ObraRelacionada | null }[] };
};

const QUERY_DETALHE = /* GraphQL */ `
  query Detalhe($id: Int, $type: MediaType) {
    Media(id: $id, type: $type) {
      id
      idMal
      type
      format
      status
      title { userPreferred romaji english native }
      coverImage { extraLarge large color }
      bannerImage
      averageScore
      popularity
      rankings { rank type allTime }
      season
      seasonYear
      startDate { year month day }
      episodes
      duration
      chapters
      volumes
      source(version: 3)
      genres
      description(asHtml: false)
      studios(isMain: true) { nodes { name } }
      trailer { id site }
      externalLinks { url site type }
      characters(sort: [ROLE, RELEVANCE], perPage: 12) {
        edges {
          role
          node { id name { userPreferred } image { medium } }
          vozJP: voiceActors(language: JAPANESE, sort: RELEVANCE) { id name { userPreferred } image { medium } }
          vozBR: voiceActors(language: PORTUGUESE, sort: RELEVANCE) { id name { userPreferred } image { medium } }
        }
      }
      relations {
        edges {
          relationType(version: 2)
          node { id type format title { userPreferred } coverImage { large color } }
        }
      }
      recommendations(sort: RATING_DESC, perPage: 8) {
        nodes {
          mediaRecommendation { id type format title { userPreferred } coverImage { large color } }
        }
      }
    }
  }
`;

/**
 * Busca uma obra pelo id. Devolve null se não existir.
 * `cache` evita buscar duas vezes na mesma visita (título da aba + página).
 */
export const buscarObra = cache(async (id: number, type: "ANIME" | "MANGA"): Promise<Obra | null> => {
  try {
    const data = await consultar<{ Media: Obra | null }>(QUERY_DETALHE, { id, type });
    return data.Media;
  } catch (erro) {
    if (erro instanceof ErroAniList && erro.status === 404) return null;
    throw erro;
  }
});

// ---------- traduções ----------

export const STATUS: Record<string, string> = {
  FINISHED: "Finalizado",
  RELEASING: "Em lançamento",
  NOT_YET_RELEASED: "Ainda não lançado",
  CANCELLED: "Cancelado",
  HIATUS: "Em hiato",
};

export const FONTE: Record<string, string> = {
  ORIGINAL: "Original",
  MANGA: "Mangá",
  LIGHT_NOVEL: "Light novel",
  VISUAL_NOVEL: "Visual novel",
  VIDEO_GAME: "Jogo",
  NOVEL: "Livro",
  WEB_NOVEL: "Web novel",
  ONE_SHOT: "One-shot",
  DOUJINSHI: "Doujinshi",
  ANIME: "Anime",
  LIVE_ACTION: "Live action",
  GAME: "Jogo",
  COMIC: "Quadrinho",
  MULTIMEDIA_PROJECT: "Projeto multimídia",
  PICTURE_BOOK: "Livro ilustrado",
  OTHER: "Outro",
};

export const TEMPORADA: Record<string, string> = {
  WINTER: "Inverno",
  SPRING: "Primavera",
  SUMMER: "Verão",
  FALL: "Outono",
};

export const RELACAO: Record<string, string> = {
  ADAPTATION: "Adaptação",
  PREQUEL: "Anterior",
  SEQUEL: "Continuação",
  PARENT: "Obra principal",
  SIDE_STORY: "História paralela",
  CHARACTER: "Mesmos personagens",
  SUMMARY: "Resumo",
  ALTERNATIVE: "Versão alternativa",
  SPIN_OFF: "Spin-off",
  OTHER: "Outro",
  SOURCE: "Obra original",
  COMPILATION: "Compilação",
  CONTAINS: "Contém",
};

export const PAPEL: Record<string, string> = {
  MAIN: "Principal",
  SUPPORTING: "Secundário",
  BACKGROUND: "Figurante",
};

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export function dataBR(d: { year: number | null; month: number | null; day: number | null }): string | null {
  if (!d.year) return null;
  if (!d.month) return String(d.year);
  return `${d.day ? d.day + " " : ""}${MESES[d.month - 1]} ${d.year}`;
}
