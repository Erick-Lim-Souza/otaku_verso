// Cliente da API GraphQL da AniList (pública, sem chave).
// Documentação: https://docs.anilist.co

const ANILIST_URL = "https://graphql.anilist.co";

export type Midia = {
  id: number;
  type: "ANIME" | "MANGA"; // Etapa 1b: necessário para montar o link (anime, mangá ou novel)
  title: { userPreferred: string };
  coverImage: { large: string; color: string | null };
  bannerImage: string | null;
  averageScore: number | null;
  seasonYear: number | null;
  startDate?: { year: number | null }; // Etapa 1b: ano de início (mangás não têm seasonYear)
  format: string | null;
  episodes: number | null;
  genres: string[];
  description: string | null;
  studios: { nodes: { name: string }[] };
};

export type ItemTop = {
  id: number;
  type: "ANIME" | "MANGA"; // home com mangás e novels: usado para montar o link
  format: string | null;
  title: { userPreferred: string };
  averageScore: number | null;
};

// Versão anterior (home só com anime):
// export type DadosHome = {
//   emAlta: Midia | null;
//   temporada: Midia[];
//   top: ItemTop[];
//   temporadaNome: string;
// };

// Home com animes, mangás e light novels (03/12/2026).
export type DadosHome = {
  /** Carrossel do topo: 3 animes em alta, 1 mangá e 1 light novel. */
  destaques: Midia[];
  temporada: Midia[];
  mangasEmAlta: Midia[];
  novelsEmAlta: Midia[];
  top: { animes: ItemTop[]; mangas: ItemTop[]; novels: ItemTop[] };
  temporadaNome: string;
};

/** Erro da AniList com o status HTTP (404 = obra não existe). */
export class ErroAniList extends Error {
  status: number;
  constructor(status: number, mensagem: string) {
    super(mensagem);
    this.status = status;
  }
}

// async function consultar<T>(...) — Etapa 1b: passou a ser exportada para as outras consultas
export async function consultar<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const resposta = await fetch(ANILIST_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query, variables }),
    // Cache de 1 hora: evita bater na API a cada visita (limite de requisições da AniList)
    next: { revalidate: 3600 },
  });

  if (!resposta.ok) {
    // throw new Error(`AniList respondeu ${resposta.status}`); // versão da Etapa 1
    throw new ErroAniList(resposta.status, `AniList respondeu ${resposta.status}`);
  }

  const json = await resposta.json();
  if (json.errors?.length) {
    throw new Error(`AniList: ${json.errors[0].message}`);
  }
  return json.data as T;
}

// Temporadas no padrão usado por AniList/MAL para exibir: jan-mar inverno, abr-jun primavera...
// function temporadaAtual(...) — Etapa 1b: exportada para o catálogo
export function temporadaAtual(data = new Date()) {
  const mes = data.getMonth(); // 0 a 11
  const ano = data.getFullYear();
  if (mes <= 2) return { season: "WINTER", nome: `Inverno ${ano}`, ano };
  if (mes <= 5) return { season: "SPRING", nome: `Primavera ${ano}`, ano };
  if (mes <= 8) return { season: "SUMMER", nome: `Verão ${ano}`, ano };
  return { season: "FALL", nome: `Outono ${ano}`, ano };
}

/** Campos usados pelos cards (home, catálogo, busca, ranking...). */
export const FRAGMENTO_CAMPOS = /* GraphQL */ `
  fragment Campos on Media {
    id
    type
    title { userPreferred }
    coverImage { large color }
    bannerImage
    averageScore
    seasonYear
    startDate { year }
    format
    episodes
    genres
    description(asHtml: false)
    studios(isMain: true) { nodes { name } }
  }
`;

// Versão anterior (home só com anime): emAlta perPage 1, temporada perPage 12 e
// top perPage 10 (type: ANIME, sort: SCORE_DESC, popularity_greater: 50000) com id, title e averageScore.
// Agora: 3 animes em alta + mangás e novels em alta (5 cada) + Top 5 de cada formato.
const QUERY_HOME = /* GraphQL */ `
  query Home($season: MediaSeason, $seasonYear: Int, $isAdult: Boolean) {
    emAlta: Page(page: 1, perPage: 3) {
      media(type: ANIME, sort: TRENDING_DESC, isAdult: $isAdult) { ...Campos }
    }
    temporada: Page(page: 1, perPage: 12) {
      media(type: ANIME, season: $season, seasonYear: $seasonYear, sort: POPULARITY_DESC, isAdult: $isAdult) { ...Campos }
    }
    mangasEmAlta: Page(page: 1, perPage: 5) {
      media(type: MANGA, format_in: [MANGA, ONE_SHOT], sort: TRENDING_DESC, isAdult: $isAdult) { ...Campos }
    }
    novelsEmAlta: Page(page: 1, perPage: 5) {
      media(type: MANGA, format: NOVEL, sort: TRENDING_DESC, isAdult: $isAdult) { ...Campos }
    }
    topAnimes: Page(page: 1, perPage: 5) {
      media(type: ANIME, sort: SCORE_DESC, popularity_greater: 50000, isAdult: $isAdult) { ...Top }
    }
    topMangas: Page(page: 1, perPage: 5) {
      media(type: MANGA, format_in: [MANGA, ONE_SHOT], sort: SCORE_DESC, popularity_greater: 20000, isAdult: $isAdult) { ...Top }
    }
    topNovels: Page(page: 1, perPage: 5) {
      media(type: MANGA, format: NOVEL, sort: SCORE_DESC, popularity_greater: 5000, isAdult: $isAdult) { ...Top }
    }
  }

  fragment Top on Media {
    id
    type
    format
    title { userPreferred }
    averageScore
  }

  # Etapa 1b: o "fragment Campos" que ficava aqui foi movido para FRAGMENTO_CAMPOS (acima),
  # para ser reaproveitado no catálogo e na busca. Campo novo: startDate { year }.
  ${FRAGMENTO_CAMPOS}
`;

// 08/12/2026: verAdulto = true só para quem pode ver +18 (src/lib/conteudo-adulto.ts).
// Sem a variável $isAdult a AniList não filtra; com false, esconde as obras +18.
// antes: export async function buscarHome(): Promise<DadosHome> { (isAdult: false fixo na consulta)
export async function buscarHome(verAdulto = false): Promise<DadosHome> {
  const t = temporadaAtual();
  // Versão anterior:
  // const data = await consultar<{ emAlta: ...; temporada: ...; top: { media: ItemTop[] } }>(QUERY_HOME, ...);
  // return { emAlta: data.emAlta.media[0] ?? null, temporada: data.temporada.media, top: data.top.media, temporadaNome: t.nome };
  type Lista<T> = { media: T[] };
  const data = await consultar<{
    emAlta: Lista<Midia>;
    temporada: Lista<Midia>;
    mangasEmAlta: Lista<Midia>;
    novelsEmAlta: Lista<Midia>;
    topAnimes: Lista<ItemTop>;
    topMangas: Lista<ItemTop>;
    topNovels: Lista<ItemTop>;
  }>(QUERY_HOME, { season: t.season, seasonYear: t.ano, ...(verAdulto ? {} : { isAdult: false }) });

  const destaques = [...data.emAlta.media, data.mangasEmAlta.media[0], data.novelsEmAlta.media[0]].filter(
    (m): m is Midia => !!m,
  );

  return {
    destaques,
    temporada: data.temporada.media,
    mangasEmAlta: data.mangasEmAlta.media,
    novelsEmAlta: data.novelsEmAlta.media,
    top: { animes: data.topAnimes.media, mangas: data.topMangas.media, novels: data.topNovels.media },
    temporadaNome: t.nome,
  };
}

// ---------- utilitários de exibição ----------

/** Nota da AniList (0–100) no formato 0–10 com uma casa. */
export function nota(score: number | null): string | null {
  return score == null ? null : (score / 10).toFixed(1);
}

const FORMATOS: Record<string, string> = {
  TV: "TV",
  TV_SHORT: "TV curta",
  MOVIE: "Filme",
  SPECIAL: "Especial",
  OVA: "OVA",
  ONA: "ONA",
  MUSIC: "Clipe",
  // Etapa 1b: formatos de mangá e novel
  MANGA: "Mangá",
  NOVEL: "Light novel",
  ONE_SHOT: "One-shot",
};

// Gêneros da AniList (lista fixa) em português
export const GENEROS: Record<string, string> = {
  Action: "Ação",
  Adventure: "Aventura",
  Comedy: "Comédia",
  Drama: "Drama",
  Ecchi: "Ecchi",
  Fantasy: "Fantasia",
  Hentai: "Hentai",
  Horror: "Terror",
  "Mahou Shoujo": "Garota mágica",
  Mecha: "Mecha",
  Music: "Música",
  Mystery: "Mistério",
  Psychological: "Psicológico",
  Romance: "Romance",
  "Sci-Fi": "Ficção científica",
  "Slice of Life": "Cotidiano",
  Sports: "Esportes",
  Supernatural: "Sobrenatural",
  Thriller: "Suspense",
};

export function generos(lista: string[]): string[] {
  return lista.map((g) => GENEROS[g] ?? g);
}

/** Endereço da página de detalhe: novel tem rota própria, o resto vai por tipo. */
export function rotaDaMidia(m: { id: number; type: string; format: string | null }): string {
  if (m.type === "ANIME") return `/anime/${m.id}`;
  if (m.format === "NOVEL") return `/novel/${m.id}`;
  return `/manga/${m.id}`;
}

export function formato(f: string | null): string {
  return f ? (FORMATOS[f] ?? f) : "Anime";
}

/** A sinopse vem com tags HTML (<br>, <i>) e em inglês; aqui só limpamos as tags. */
export function limparSinopse(texto: string | null, max = 280): string {
  if (!texto) return "";
  const limpo = texto
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return limpo.length > max ? limpo.slice(0, max).trimEnd() + "…" : limpo;
}
