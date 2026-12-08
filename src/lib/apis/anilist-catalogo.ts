import { consultar, FRAGMENTO_CAMPOS, GENEROS, temporadaAtual, type Midia } from "./anilist";

// Catálogo (/explorar) e busca (/busca): mesma consulta, filtros diferentes.

export type TipoObra = "anime" | "manga" | "novel";
export type Ordem = "populares" | "nota" | "tendencia" | "recentes";

export type Filtros = {
  tipo: TipoObra | null; // null = todos (só na busca)
  ordem: Ordem;
  genero: string | null; // nome em inglês, como a AniList usa
  temporada: boolean; // só a temporada atual (anime)
  q: string | null;
  pagina: number;
};

export const TIPOS: { valor: TipoObra; rotulo: string }[] = [
  { valor: "anime", rotulo: "Animes" },
  { valor: "manga", rotulo: "Mangás" },
  { valor: "novel", rotulo: "Light Novels" },
];

export const ORDENS: { valor: Ordem; rotulo: string }[] = [
  { valor: "populares", rotulo: "Populares" },
  { valor: "nota", rotulo: "Melhor nota" },
  { valor: "tendencia", rotulo: "Em alta" },
  { valor: "recentes", rotulo: "Mais recentes" },
];

const SORT: Record<Ordem, string> = {
  populares: "POPULARITY_DESC",
  nota: "SCORE_DESC",
  tendencia: "TRENDING_DESC",
  recentes: "START_DATE_DESC",
};

/** Gêneros oferecidos no filtro (sem conteúdo adulto). */
export const GENEROS_FILTRO = Object.keys(GENEROS).filter((g) => g !== "Hentai");

/** 08/12/2026: o gênero "Hentai" só aparece no filtro para quem pode ver +18. */
export function generosDoFiltro(verAdulto: boolean): string[] {
  return verAdulto ? Object.keys(GENEROS) : GENEROS_FILTRO;
}

type Params = { [k: string]: string | string[] | undefined };

function um(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

/** Lê os filtros da URL, ignorando valores inválidos. */
// antes: export function lerFiltros(sp: Params, padraoTipo: TipoObra | null): Filtros {
export function lerFiltros(sp: Params, padraoTipo: TipoObra | null, verAdulto = false): Filtros {
  const tipo = um(sp.tipo);
  const ordem = um(sp.ordem);
  const genero = um(sp.genero);
  const pagina = Number(um(sp.pagina));
  const q = um(sp.q)?.trim().slice(0, 100);
  return {
    tipo: TIPOS.some((t) => t.valor === tipo) ? (tipo as TipoObra) : padraoTipo,
    ordem: ORDENS.some((o) => o.valor === ordem) ? (ordem as Ordem) : "populares",
    genero: genero && generosDoFiltro(verAdulto).includes(genero) ? genero : null,
    temporada: um(sp.temporada) === "atual",
    q: q || null,
    pagina: Number.isInteger(pagina) && pagina > 0 && pagina <= 200 ? pagina : 1,
  };
}

/** Monta a URL mantendo os filtros e trocando só o que mudou. */
export function urlFiltros(base: string, f: Filtros, mudar: Partial<Filtros>): string {
  const n = { ...f, pagina: 1, ...mudar };
  const p = new URLSearchParams();
  if (n.q) p.set("q", n.q);
  if (n.tipo) p.set("tipo", n.tipo);
  if (n.ordem !== "populares") p.set("ordem", n.ordem);
  if (n.genero) p.set("genero", n.genero);
  if (n.temporada && n.tipo === "anime") p.set("temporada", "atual");
  if (n.pagina > 1) p.set("pagina", String(n.pagina));
  const s = p.toString();
  return s ? `${base}?${s}` : base;
}

const QUERY_CATALOGO = /* GraphQL */ `
  query Catalogo(
    $page: Int
    $type: MediaType
    $formatIn: [MediaFormat]
    $formatNotIn: [MediaFormat]
    $genre: String
    $sort: [MediaSort]
    $season: MediaSeason
    $seasonYear: Int
    $search: String
    $status: MediaStatus
    $popMin: Int
    $perPage: Int
    $tag: String
    $inicioAntes: FuzzyDateInt
    $isAdult: Boolean
  ) {
    Page(page: $page, perPage: $perPage) {
      pageInfo { currentPage hasNextPage }
      media(
        type: $type
        format_in: $formatIn
        format_not_in: $formatNotIn
        genre: $genre
        sort: $sort
        season: $season
        seasonYear: $seasonYear
        search: $search
        status: $status
        popularity_greater: $popMin
        tag: $tag
        startDate_lesser: $inicioAntes
        isAdult: $isAdult
      ) { ...Campos }
    }
  }
  ${FRAGMENTO_CAMPOS}
`;

export type ResultadoCatalogo = { obras: Midia[]; temProxima: boolean; temporadaNome: string | null };

/** Opções extras usadas pelo Ranking e pelo Em breve. */
export type Extras = {
  status?: "NOT_YET_RELEASED";
  popularidadeMin?: number;
  porPagina?: number;
  tag?: string; // tag da AniList, ex.: "Shounen" (usado nas Galáxias)
  inicioAntes?: number; // data no formato AAAAMMDD, ex.: 20000101
};

// antes: export async function buscarCatalogo(f: Filtros, extras: Extras = {}) (isAdult: false fixo)
// 08/12/2026: verAdulto = true só para quem pode ver +18 (src/lib/conteudo-adulto.ts).
export async function buscarCatalogo(f: Filtros, extras: Extras = {}, verAdulto = false): Promise<ResultadoCatalogo> {
  const vars: Record<string, unknown> = { page: f.pagina, perPage: extras.porPagina ?? 30 };
  if (!verAdulto) vars.isAdult = false; // sem a variável, a AniList não filtra
  if (extras.status) vars.status = extras.status;
  if (extras.popularidadeMin) vars.popMin = extras.popularidadeMin;
  if (extras.tag) vars.tag = extras.tag;
  if (extras.inicioAntes) vars.inicioAntes = extras.inicioAntes;

  if (f.tipo === "anime") vars.type = "ANIME";
  if (f.tipo === "manga") {
    vars.type = "MANGA";
    vars.formatNotIn = ["NOVEL"];
  }
  if (f.tipo === "novel") {
    vars.type = "MANGA";
    vars.formatIn = ["NOVEL"];
  }
  if (f.genero) vars.genre = f.genero;

  let temporadaNome: string | null = null;
  if (f.temporada && f.tipo === "anime") {
    const t = temporadaAtual();
    vars.season = t.season;
    vars.seasonYear = t.ano;
    temporadaNome = t.nome;
  }

  // Na busca, os resultados mais parecidos com o texto vêm primeiro
  if (f.q) {
    vars.search = f.q;
    vars.sort = ["SEARCH_MATCH"];
  } else {
    vars.sort = [SORT[f.ordem]];
  }

  const data = await consultar<{ Page: { pageInfo: { hasNextPage: boolean }; media: Midia[] } }>(QUERY_CATALOGO, vars);
  return { obras: data.Page.media, temProxima: data.Page.pageInfo.hasNextPage, temporadaNome };
}
