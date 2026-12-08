import { cache } from "react";
import { consultar, ErroAniList } from "./anilist";

// Personagens: lista dos mais favoritados (com busca) e página de cada um.

export type PersonagemResumo = {
  id: number;
  name: { userPreferred: string };
  image: { large: string | null };
  favourites: number | null;
};

type Pessoa = { id: number; name: { userPreferred: string }; image: { medium: string | null } };

export type Personagem = {
  id: number;
  name: { userPreferred: string; full: string | null; native: string | null; alternative: string[] };
  image: { large: string | null };
  description: string | null;
  gender: string | null;
  age: string | null;
  bloodType: string | null;
  dateOfBirth: { month: number | null; day: number | null };
  favourites: number | null;
  media: {
    edges: {
      characterRole: string;
      node: {
        id: number;
        type: "ANIME" | "MANGA";
        format: string | null;
        isAdult: boolean | null; // 08/12/2026: obra +18
        title: { userPreferred: string };
        coverImage: { large: string; color: string | null };
        seasonYear: number | null;
        startDate: { year: number | null };
      };
      vozJP: Pessoa[];
      vozBR: Pessoa[];
    }[];
  };
};

const QUERY_LISTA = /* GraphQL */ `
  query Personagens($page: Int, $search: String, $sort: [CharacterSort]) {
    Page(page: $page, perPage: 36) {
      pageInfo { hasNextPage }
      characters(search: $search, sort: $sort) {
        id
        name { userPreferred }
        image { large }
        favourites
      }
    }
  }
`;

export async function buscarPersonagens(pagina: number, q: string | null) {
  const data = await consultar<{ Page: { pageInfo: { hasNextPage: boolean }; characters: PersonagemResumo[] } }>(
    QUERY_LISTA,
    q ? { page: pagina, search: q, sort: ["SEARCH_MATCH"] } : { page: pagina, sort: ["FAVOURITES_DESC"] },
  );
  return { personagens: data.Page.characters, temProxima: data.Page.pageInfo.hasNextPage };
}

const QUERY_PERSONAGEM = /* GraphQL */ `
  query Personagem($id: Int) {
    Character(id: $id) {
      id
      name { userPreferred full native alternative }
      image { large }
      description(asHtml: false)
      gender
      age
      bloodType
      dateOfBirth { month day }
      favourites
      media(sort: POPULARITY_DESC, perPage: 24) {
        edges {
          characterRole
          node {
            id
            type
            format
            isAdult
            title { userPreferred }
            coverImage { large color }
            seasonYear
            startDate { year }
          }
          vozJP: voiceActors(language: JAPANESE, sort: RELEVANCE) { id name { userPreferred } image { medium } }
          vozBR: voiceActors(language: PORTUGUESE, sort: RELEVANCE) { id name { userPreferred } image { medium } }
        }
      }
    }
  }
`;

export const buscarPersonagem = cache(async (id: number): Promise<Personagem | null> => {
  try {
    const data = await consultar<{ Character: Personagem | null }>(QUERY_PERSONAGEM, { id });
    return data.Character;
  } catch (erro) {
    if (erro instanceof ErroAniList && erro.status === 404) return null;
    throw erro;
  }
});

/** Dubladores únicos de todas as obras do personagem (BR e JP). */
export function dubladores(p: Personagem) {
  const unicos = (lista: Pessoa[]) => [...new Map(lista.map((v) => [v.id, v])).values()];
  return {
    br: unicos(p.media.edges.flatMap((e) => e.vozBR)),
    jp: unicos(p.media.edges.flatMap((e) => e.vozJP)),
  };
}

/**
 * A biografia da AniList usa marcações próprias: ~!spoiler!~, __negrito__, [texto](link).
 * Tiramos os spoilers e as marcações, ficando só o texto.
 */
export function limparBio(texto: string | null): string {
  if (!texto) return "";
  return texto
    .replace(/~![\s\S]*?!~/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/__|\*\*|~~/g, "")
    .replace(/(^|[^\w])_([^_\n]+)_(?=[^\w]|$)/g, "$1$2") // _itálico_
    .replace(/<[^>]+>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export const GENERO_PERSONAGEM: Record<string, string> = {
  Male: "Masculino",
  Female: "Feminino",
  "Non-binary": "Não binário",
};

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

export function aniversario(d: { month: number | null; day: number | null }): string | null {
  if (!d.month) return null;
  return d.day ? `${d.day} de ${MESES[d.month - 1]}` : MESES[d.month - 1];
}

/** 08/12/2026: tira as obras +18 da página do personagem para quem não pode ver (roda no servidor). */
export function semObrasAdultas(p: Personagem, verAdulto: boolean): Personagem {
  if (verAdulto) return p;
  return { ...p, media: { edges: p.media.edges.filter((e) => !e.node.isAdult) } };
}
