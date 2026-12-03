import type { Extras, Ordem } from "./apis/anilist-catalogo";

// "Galáxias": coleções temáticas. Ideia reaproveitada do OtakuVerso antigo (src/app/galaxies).
// No antigo os filtros não funcionavam; aqui cada galáxia vira um filtro real da AniList.
// Ficaram de fora: "Galáxia Brasil" (a AniList não informa dublagem BR por obra)
// e "Galáxia dos Gêneros" (o catálogo já filtra por gênero).

export type Galaxia = {
  id: string;
  nome: string;
  descricao: string;
  cor: string;
  ordem: Ordem;
  extras: Extras;
};

export const GALAXIAS: Galaxia[] = [
  {
    id: "iniciantes",
    nome: "Galáxia dos Iniciantes",
    descricao: "Os títulos mais vistos do planeta. Perfeito para começar a jornada otaku.",
    cor: "#00FF88",
    ordem: "populares",
    extras: { popularidadeMin: 300000 },
  },
  {
    id: "shonen",
    nome: "Galáxia Shonen",
    descricao: "Ação, aventura e superação para o coração otaku.",
    cor: "#FF6B35",
    ordem: "populares",
    extras: { tag: "Shounen" },
  },
  {
    id: "shoujo",
    nome: "Galáxia Shoujo",
    descricao: "Romance, drama e emoções que tocam o coração.",
    cor: "#FF9CEE",
    ordem: "populares",
    extras: { tag: "Shoujo" },
  },
  {
    id: "seinen",
    nome: "Galáxia Seinen",
    descricao: "Narrativas maduras e complexas para mentes curiosas.",
    cor: "#9D4EDD",
    ordem: "populares",
    extras: { tag: "Seinen" },
  },
  {
    id: "josei",
    nome: "Galáxia Josei",
    descricao: "Histórias realistas sobre vida adulta e relacionamentos.",
    cor: "#E05FE0",
    ordem: "populares",
    extras: { tag: "Josei" },
  },
  {
    id: "isekai",
    nome: "Galáxia Isekai",
    descricao: "Heróis transportados para outros mundos, níveis e magia.",
    cor: "#4DB8FF",
    ordem: "populares",
    extras: { tag: "Isekai" },
  },
  {
    id: "infantil",
    nome: "Galáxia Infantil",
    descricao: "Aventuras mágicas para toda a família.",
    cor: "#FFD166",
    ordem: "populares",
    extras: { tag: "Kids" },
  },
  {
    id: "diversidade",
    nome: "Galáxia da Diversidade",
    descricao: "Representatividade e inclusão em primeiro lugar.",
    cor: "#EF476F",
    ordem: "populares",
    extras: { tag: "LGBTQ+ Themes" },
  },
  {
    id: "classicos",
    nome: "Galáxia dos Clássicos",
    descricao: "Os títulos de antes dos anos 2000 que marcaram gerações.",
    cor: "#FFD700",
    ordem: "nota",
    extras: { inicioAntes: 20000101, popularidadeMin: 20000 },
  },
];

export function acharGalaxia(id: string): Galaxia | undefined {
  return GALAXIAS.find((g) => g.id === id);
}
