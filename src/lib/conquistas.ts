// Conquistas do jogador (04/12/2026). Calculadas na hora a partir da Minha Lista, do perfil e da
// comunidade. Desde 04/12/2026 são 100, em 8 grupos, e cada uma dá XP: o XP só entra na conta
// quando o jogador aperta "Receber" (fica guardado na tabela conquista_resgatada, SQL 006).
// Para criar uma conquista nova, acrescente um item abaixo. O id NUNCA pode mudar depois,
// porque é ele que fica guardado quando o XP é recebido.
import { nivelDoXp } from "./jogador";
import type { TipoLista } from "./lista";
import type { IconeConquista, NivelMedalha } from "./medalhas"; // medalhas (08/12/2026)

/** Números do jogador usados pelas conquistas (montados em conquistas-servidor.ts). */
export type Estatisticas = {
  total: number;
  completos: number;
  comNota: number;
  /** XP total: o da lista mais o das conquistas já recebidas */
  xp: number;
  porTipo: Record<TipoLista, number>;
  // Novos em 04/12/2026 (100 conquistas)
  episodios: number;
  capitulos: number;
  planejados: number;
  notaDez: number;
  perfilCompleto: boolean;
  temFoto: boolean;
  temMoldura: boolean;
  perfilPublico: boolean;
  diasDeConta: number;
  favoritos: number;
  personagensComNota: number;
  comentarios: number;
  amigos: number;
  // Fase 2 (08/12/2026)
  /** OVAs, ONAs e especiais completos (pelo formato salvo da AniList) */
  ovasCompletos: number;
  filmesComNota: number;
  /** completou um anime com mais de 500 episódios */
  obraLonga: boolean;
  animesCompletos: number;
  animesAbandonados: number;
  oneShots: number;
  novelsCompletas: number;
  /** novels com pelo menos 1 capítulo marcado */
  novelsIniciadas: number;
  capitulosNovel: number;
  /** obras em andamento (Assistindo/Lendo) */
  emAndamento: number;
  /** quantos valores de nota diferentes já usou (1 a 10) */
  notasDiferentes: number;
  /** obras em que fez o primeiro comentário */
  primeiroAComentar: number;
  comentariosSpoiler: number;
  /** obras diferentes comentadas (sem contar personagens) */
  obrasComentadas: number;
  /** denúncias feitas em comentários que acabaram ocultados */
  denunciasAceitas: number;
  avatarDoSite: boolean;
  /** posição no ranking de /comunidade (0 = fora do ranking ou perfil fechado) */
  posicaoRanking: number;
  // 200 conquistas (08/12/2026): números separados por tipo
  tipos: Record<TipoLista, NumerosDoTipo>;
  tvCompletos: number;
  filmesCompletos: number;
  tvShortCompletos: number;
  onaCompletos: number;
  capitulosManga: number;
  /** completou um mangá com mais de 200 capítulos */
  mangaLonga: boolean;
  /** completou uma novel com mais de 500 capítulos */
  novelLonga: boolean;
  /** preenchido por avaliarConquistas: quantas conquistas comuns já estão liberadas */
  conquistasLiberadas: number;
};

/** Números de um tipo (anime, mangá ou novel) para as conquistas separadas (08/12/2026) */
export type NumerosDoTipo = {
  completos: number;
  comNota: number;
  notaDez: number;
  somaNotas: number;
  planejados: number;
  emAndamento: number;
  /** completou uma obra com 100 ou mais episódios/capítulos */
  longa100: boolean;
};
export const NUMEROS_TIPO_VAZIOS: NumerosDoTipo = { completos: 0, comNota: 0, notaDez: 0, somaNotas: 0, planejados: 0, emAndamento: 0, longa100: false };

export const ESTATISTICAS_VAZIAS: Estatisticas = {
  total: 0,
  completos: 0,
  comNota: 0,
  xp: 0,
  porTipo: { ANIME: 0, MANGA: 0, NOVEL: 0 },
  episodios: 0,
  capitulos: 0,
  planejados: 0,
  notaDez: 0,
  perfilCompleto: false,
  temFoto: false,
  temMoldura: false,
  perfilPublico: false,
  diasDeConta: 0,
  favoritos: 0,
  personagensComNota: 0,
  comentarios: 0,
  amigos: 0,
  ovasCompletos: 0,
  filmesComNota: 0,
  obraLonga: false,
  animesCompletos: 0,
  animesAbandonados: 0,
  oneShots: 0,
  novelsCompletas: 0,
  novelsIniciadas: 0,
  capitulosNovel: 0,
  emAndamento: 0,
  notasDiferentes: 0,
  primeiroAComentar: 0,
  comentariosSpoiler: 0,
  obrasComentadas: 0,
  denunciasAceitas: 0,
  avatarDoSite: false,
  posicaoRanking: 0,
  tipos: { ANIME: NUMEROS_TIPO_VAZIOS, MANGA: NUMEROS_TIPO_VAZIOS, NOVEL: NUMEROS_TIPO_VAZIOS },
  tvCompletos: 0,
  filmesCompletos: 0,
  tvShortCompletos: 0,
  onaCompletos: 0,
  capitulosManga: 0,
  mangaLonga: false,
  novelLonga: false,
  conquistasLiberadas: 0,
};

export const GRUPOS = [
  { id: "colecionador", nome: "Colecionador", descricao: "Obras na sua lista" },
  { id: "maratonista", nome: "Maratonista", descricao: "Obras completas" },
  { id: "critico", nome: "Crítico", descricao: "Notas dadas" },
  // { id: "formatos", nome: "Anime, mangá e novel", descricao: "Cada formato na lista" }, // até 08/12/2026: virou 3 grupos
  { id: "anime", nome: "Anime", descricao: "Animes na lista, completos, notas e formatos" },
  { id: "manga", nome: "Mangá", descricao: "Mangás na lista, completos, notas e capítulos" },
  { id: "novel", nome: "Light Novel", descricao: "Novels na lista, completas, notas e capítulos" },
  { id: "dedicacao", nome: "Dedicação", descricao: "Episódios e capítulos" },
  { id: "jogador", nome: "Jogador", descricao: "Níveis alcançados" },
  { id: "explorador", nome: "Explorador", descricao: "Perfil e conta" },
  { id: "comunidade", nome: "Comunidade", descricao: "Personagens, comentários e amigos" },
] as const;

export type GrupoId = (typeof GRUPOS)[number]["id"];

type Conquista = {
  id: string;
  grupo: GrupoId;
  nome: string;
  descricao: string;
  emblema: string;
  /** Medalha (08/12/2026): arquivo em public/conquistas/<icone>.webp. Mesmo ícone em toda a escada. */
  icone: IconeConquista;
  /** Moldura da medalha: 1 Bronze, 2 Prata, 3 Ouro, 4 Diamante */
  nivel: NivelMedalha;
  /** XP recebido ao apertar "Receber" */
  xp: number;
  /** Secreta (08/12/2026): nome e descrição ficam escondidos até liberar */
  secreta?: boolean;
  /** Conta outras conquistas (Mestre das Conquistas): é avaliada por último */
  contaConquistas?: boolean;
  /** Escada a que pertence (prefixo do id), para a janela de detalhes (08/12/2026) */
  escada?: string;
  /** Quanto o jogador já tem e quanto precisa. Liberada quando atual >= meta. */
  progresso: (e: Estatisticas) => { atual: number; meta: number };
};

/** Na escada, a moldura sobe em 4 partes: o começo é Bronze e o fim é Diamante. */
function nivelDoDegrau(i: number, n: number): NivelMedalha {
  if (n <= 1) return 1;
  return (Math.min(3, Math.floor((i * 4) / n)) + 1) as NivelMedalha;
}

/** Conquistas únicas: a moldura vem do XP (até 25 = Bronze, 50 = Prata, 100 ou mais = Ouro). */
function molduraDoXp(xp: number): NivelMedalha {
  // return xp >= 100 ? 3 : xp >= 50 ? 2 : 1; // antes da Fase 2 (08/12/2026)
  return xp >= 500 ? 4 : xp >= 100 ? 3 : xp >= 50 ? 2 : 1;
}

/** Conquista única com meta numérica (ex.: 10 OVAs). A moldura vem do XP. */
function meta(
  grupo: GrupoId,
  id: string,
  nome: string,
  descricao: string,
  icone: IconeConquista,
  xp: number,
  alvo: number,
  valor: (e: Estatisticas) => number,
  extra: Partial<Pick<Conquista, "secreta" | "contaConquistas">> = {},
): Conquista {
  return { id, grupo, nome, descricao, emblema: "🏅", icone, nivel: molduraDoXp(xp), xp, progresso: (e) => ({ atual: valor(e), meta: alvo }), ...extra };
}

/** Recompensa pela dificuldade: o primeiro degrau dá 10 XP e o último 500 XP. */
const RECOMPENSAS = [10, 25, 50, 100, 250, 500];
function xpDoDegrau(i: number, n: number) {
  if (n <= 1) return RECOMPENSAS[0];
  return RECOMPENSAS[Math.round((i * (RECOMPENSAS.length - 1)) / (n - 1))];
}

const fmt = (n: number) => n.toLocaleString("pt-BR");

/** Cria uma escada de conquistas do mesmo tipo (1, 5, 10...). */
function degraus(
  grupo: GrupoId,
  prefixo: string,
  icone: IconeConquista,
  passos: { meta: number; nome: string; emblema: string }[],
  descricao: (meta: number) => string,
  valor: (e: Estatisticas) => number,
): Conquista[] {
  return passos.map((p, i) => ({
    id: `${prefixo}-${p.meta}`,
    grupo,
    nome: p.nome,
    descricao: descricao(p.meta),
    emblema: p.emblema,
    icone,
    nivel: nivelDoDegrau(i, passos.length),
    escada: prefixo,
    xp: xpDoDegrau(i, passos.length),
    progresso: (e) => ({ atual: valor(e), meta: p.meta }),
  }));
}

const plural = (n: number, um: string, varios: string) => (n === 1 ? `${fmt(n)} ${um}` : `${fmt(n)} ${varios}`);

/** Uma conquista de sim ou não (perfil completo, foto...). */
function unica(grupo: GrupoId, id: string, nome: string, descricao: string, emblema: string, icone: IconeConquista, xp: number, feito: (e: Estatisticas) => boolean): Conquista {
  return { id, grupo, nome, descricao, emblema, icone, nivel: molduraDoXp(xp), xp, progresso: (e) => ({ atual: feito(e) ? 1 : 0, meta: 1 }) };
}

/** 200 conquistas (08/12/2026): escadas parecidas para Anime, Mangá e Light Novel, cada uma separada. */
const TEXTO_TIPO: Record<TipoLista, { id: string; grupo: GrupoId; um: string; varios: string; obra: string; icone: IconeConquista; artigo: "o" | "a" }> = {
  ANIME: { id: "anime", grupo: "anime", um: "anime", varios: "animes", obra: "Anime", icone: "pioneiro", artigo: "o" },
  MANGA: { id: "manga", grupo: "manga", um: "mangá", varios: "mangás", obra: "Mangá", icone: "favorito", artigo: "o" },
  NOVEL: { id: "novel", grupo: "novel", um: "light novel", varios: "light novels", obra: "Novel", icone: "mentor", artigo: "a" },
};

function porTipo(tipo: TipoLista): Conquista[] {
  const t = TEXTO_TIPO[tipo];
  const n = (e: Estatisticas) => e.tipos[tipo];
  const media = (e: Estatisticas) => (n(e).comNota ? n(e).somaNotas / n(e).comNota : 0);
  // Novel: 1 e 5 completas já existem (novels-completas-1 e -5)
  const completas = tipo === "NOVEL" ? [10, 25, 50, 100] : [1, 5, 10, 25, 50, 100];
  const feitos = t.artigo === "a" ? "completas" : "completos";
  const nomesCompletas: Record<number, string> = {
    1: `Primeiro ${t.um} completo`, // só anime e mangá (a novel começa em 10)
    5: `Cinco ${t.varios} ${feitos}`,
    10: `Dez ${t.varios} no currículo`,
    25: `Veterano de ${t.varios}`,
    50: `Mestre de ${t.varios}`,
    100: `Cem ${t.varios} ${feitos}`,
  };
  const passo = (meta: number, nome: string) => ({ meta, nome, emblema: "🏅" });
  return [
    ...degraus(
      t.grupo,
      `${t.id}-completas`,
      t.icone,
      completas.map((m) => passo(m, nomesCompletas[m])),
      (m) => (m === 1 ? `Complete ${t.artigo === "a" ? "a primeira" : "o primeiro"} ${t.um}.` : `Complete ${fmt(m)} ${t.varios}.`),
      (e) => n(e).completos,
    ),
    ...degraus(
      t.grupo,
      `${t.id}-notas`,
      "editor-mestre",
      [passo(1, `Primeira nota de ${t.um}`), passo(10, `Crítico de ${t.varios}`), passo(25, `Olho treinado (${t.obra})`), passo(50, `Jurado de ${t.varios}`), passo(100, `Oráculo de ${t.varios}`)],
      (m) => (m === 1 ? `Dê nota a ${t.artigo === "a" ? "uma" : "um"} ${t.um}.` : `Dê nota a ${fmt(m)} ${t.varios}.`),
      (e) => n(e).comNota,
    ),
    ...degraus(
      t.grupo,
      `${t.id}-nota10`,
      "coracao-ouro",
      [passo(1, `Nota 10 (${t.obra})`), passo(5, `Cinco obras-primas (${t.obra})`), passo(10, `Galeria de obras-primas (${t.obra})`)],
      (m) => (m === 1 ? `Dê nota 10 a ${t.artigo === "a" ? "uma" : "um"} ${t.um}.` : `Dê nota 10 a ${fmt(m)} ${t.varios}.`),
      (e) => n(e).notaDez,
    ),
    ...degraus(
      t.grupo,
      `${t.id}-planejados`,
      "arquiteto",
      [passo(5, `Planos de ${t.varios}`), passo(25, `Fila de ${t.varios}`)],
      (m) => `Tenha ${fmt(m)} ${t.varios} como Planejado.`,
      (e) => n(e).planejados,
    ).map((c, i) => ({ ...c, xp: [10, 50][i] })),
    meta(t.grupo, `${t.id}-andamento-5`, `Vários ao mesmo tempo (${t.obra})`, `Tenha 5 ${t.varios} em andamento ao mesmo tempo.`, "influenciador", 25, 5, (e) => n(e).emAndamento),
    meta(t.grupo, `${t.id}-exigente`, `Crítico exigente (${t.obra})`, `Dê nota a 20 ${t.varios} com média 6 ou menos.`, "debatedor", 50, 20, (e) =>
      media(e) <= 6 ? n(e).comNota : Math.min(n(e).comNota, 19),
    ),
    meta(t.grupo, `${t.id}-coracao-mole`, `Coração mole (${t.obra})`, `Dê nota a 20 ${t.varios} com média 9 ou mais.`, "apoiador", 50, 20, (e) =>
      media(e) >= 9 ? n(e).comNota : Math.min(n(e).comNota, 19),
    ),
    meta(
      t.grupo,
      `${t.id}-longa-100`,
      `Jornada longa (${t.obra})`,
      `Complete ${t.artigo === "a" ? "uma" : "um"} ${t.um} com 100 ou mais ${tipo === "ANIME" ? "episódios" : "capítulos"}.`,
      "mecenas",
      50,
      1,
      (e) => (n(e).longa100 ? 1 : 0),
    ),
  ];
}

export const CONQUISTAS: Conquista[] = [
  // Colecionador (10)
  ...degraus(
    "colecionador",
    "obras",
    "colecionador",
    [
      { meta: 1, nome: "Primeiro passo", emblema: "🌱" },
      { meta: 5, nome: "Prateleira nova", emblema: "📗" },
      { meta: 10, nome: "Colecionador", emblema: "📚" },
      { meta: 25, nome: "Estante cheia", emblema: "🗄️" },
      { meta: 50, nome: "Biblioteca viva", emblema: "🏛️" },
      { meta: 100, nome: "Guardião do Multiverso", emblema: "🌌" },
      { meta: 200, nome: "Arquivista", emblema: "🗃️" },
      { meta: 300, nome: "Acervo lendário", emblema: "🏯" },
      { meta: 500, nome: "Museu otaku", emblema: "🏰" },
      { meta: 1000, nome: "Biblioteca de Alexandria", emblema: "🌠" },
    ],
    (m) => `Tenha ${plural(m, "obra", "obras")} na lista.`,
    (e) => e.total,
  ),
  // Maratonista (10)
  ...degraus(
    "maratonista",
    "completas",
    "maratona",
    [
      { meta: 1, nome: "Missão cumprida", emblema: "✅" },
      { meta: 5, nome: "Pegando o ritmo", emblema: "👟" },
      { meta: 10, nome: "Maratonista", emblema: "🏃" },
      { meta: 25, nome: "Fôlego de herói", emblema: "💨" },
      { meta: 50, nome: "Lenda das maratonas", emblema: "🏆" },
      { meta: 100, nome: "Cem finais", emblema: "🎬" },
      { meta: 150, nome: "Sem pausa", emblema: "⏩" },
      { meta: 200, nome: "Resistência infinita", emblema: "♾️" },
      { meta: 300, nome: "Mestre dos finais", emblema: "🎌" },
      { meta: 500, nome: "Imortal do sofá", emblema: "🛋️" },
    ],
    (m) => (m === 1 ? "Complete a primeira obra." : `Complete ${fmt(m)} obras.`),
    (e) => e.completos,
  ),
  // Crítico (8)
  ...degraus(
    "critico",
    "notas",
    "critico-sincero",
    [
      { meta: 1, nome: "Primeira opinião", emblema: "⭐" },
      { meta: 5, nome: "Opinião formada", emblema: "💬" },
      { meta: 10, nome: "Crítico", emblema: "🎖️" },
      { meta: 25, nome: "Olho clínico", emblema: "🧐" },
      { meta: 50, nome: "Crítico lendário", emblema: "👑" },
      { meta: 100, nome: "Jurado do multiverso", emblema: "⚖️" },
      { meta: 250, nome: "Voz da comunidade", emblema: "📣" },
      { meta: 500, nome: "Oráculo das notas", emblema: "🔮" },
    ],
    (m) => (m === 1 ? "Dê nota a uma obra." : `Dê nota a ${fmt(m)} obras.`),
    (e) => e.comNota,
  ),
  // Formatos (24)
  ...degraus(
    "anime",
    "anime",
    "explorador",
    [
      { meta: 1, nome: "Primeiro episódio", emblema: "📺" },
      { meta: 5, nome: "Fã de animes", emblema: "🍿" },
      { meta: 10, nome: "Otaku de animes", emblema: "🎞️" },
      { meta: 25, nome: "Temporada completa", emblema: "📡" },
      { meta: 50, nome: "Mestre dos animes", emblema: "🎥" },
      { meta: 100, nome: "Estúdio particular", emblema: "🎬" },
      { meta: 200, nome: "Enciclopédia anime", emblema: "🗾" },
      { meta: 500, nome: "Lenda dos animes", emblema: "🐉" },
    ],
    (m) => `Tenha ${plural(m, "anime", "animes")} na lista.`,
    (e) => e.porTipo.ANIME,
  ),
  ...degraus(
    "manga",
    "manga",
    "primeira-leitura",
    [
      { meta: 1, nome: "Primeira página", emblema: "📖" },
      { meta: 5, nome: "Fã de mangás", emblema: "📕" },
      { meta: 10, nome: "Leitor de mangás", emblema: "📘" },
      { meta: 25, nome: "Pilha de volumes", emblema: "📦" },
      { meta: 50, nome: "Mestre dos mangás", emblema: "🖋️" },
      { meta: 100, nome: "Banca particular", emblema: "🏪" },
      { meta: 200, nome: "Enciclopédia mangá", emblema: "🗻" },
      { meta: 500, nome: "Lenda dos mangás", emblema: "🌸" },
    ],
    (m) => `Tenha ${plural(m, "mangá", "mangás")} na lista.`,
    (e) => e.porTipo.MANGA,
  ),
  ...degraus(
    "novel",
    "novel",
    "noite-em-claro",
    [
      { meta: 1, nome: "Primeiro capítulo", emblema: "📜" },
      { meta: 3, nome: "Curioso das novels", emblema: "🕯️" },
      { meta: 5, nome: "Devorador de novels", emblema: "📙" },
      { meta: 10, nome: "Leitor noturno", emblema: "🌙" },
      { meta: 25, nome: "Mestre das novels", emblema: "🪶" },
      { meta: 50, nome: "Biblioteca de novels", emblema: "📓" },
      { meta: 100, nome: "Sábio das letras", emblema: "🧙" },
      { meta: 200, nome: "Lenda das novels", emblema: "🦉" },
    ],
    (m) => `Tenha ${plural(m, "light novel", "light novels")} na lista.`,
    (e) => e.porTipo.NOVEL,
  ),
  // Dedicação (12)
  ...degraus(
    "dedicacao",
    "episodios",
    "chama-eterna",
    [
      { meta: 10, nome: "Aquecimento", emblema: "▶️" },
      { meta: 50, nome: "Fim de semana inteiro", emblema: "📆" },
      { meta: 100, nome: "Cem episódios", emblema: "💯" },
      { meta: 500, nome: "Olhos de aço", emblema: "👀" },
      { meta: 1000, nome: "Mil episódios", emblema: "🔥" },
      { meta: 2500, nome: "Vive no anime", emblema: "🌀" },
      { meta: 5000, nome: "Lenda da maratona", emblema: "🌋" },
    ],
    (m) => `Marque ${fmt(m)} episódios assistidos.`,
    (e) => e.episodios,
  ),
  ...degraus(
    "dedicacao",
    "capitulos",
    "devorador",
    [
      { meta: 10, nome: "Folheando", emblema: "📄" },
      { meta: 100, nome: "Cem capítulos", emblema: "📑" },
      { meta: 500, nome: "Leitor voraz", emblema: "🐛" },
      { meta: 1000, nome: "Mil capítulos", emblema: "📚" },
      { meta: 5000, nome: "Devorador de mundos", emblema: "🪐" },
    ],
    (m) => `Marque ${fmt(m)} capítulos lidos.`,
    (e) => e.capitulos,
  ),
  // Jogador (10)
  ...degraus(
    "jogador",
    "nivel",
    "lenda-viva",
    [
      { meta: 2, nome: "Recruta", emblema: "🪖" },
      { meta: 5, nome: "Aventureiro", emblema: "⚔️" },
      { meta: 10, nome: "Herói do OtakuVerso", emblema: "🐉" },
      { meta: 15, nome: "Veterano", emblema: "🛡️" },
      { meta: 20, nome: "Campeão", emblema: "🥇" },
      { meta: 25, nome: "Mestre de guilda", emblema: "🏰" },
      { meta: 30, nome: "Sábio ancestral", emblema: "📿" },
      { meta: 40, nome: "Semideus", emblema: "⚡" },
      { meta: 50, nome: "Lenda viva", emblema: "🌟" },
      { meta: 75, nome: "Deus do Multiverso", emblema: "👁️" },
    ],
    (m) => `Chegue ao nível ${m}.`,
    (e) => nivelDoXp(e.xp).nivel,
  ),
  // Explorador (10)
  unica("explorador", "perfil-completo", "Identidade revelada", "Escolha raça, classe e universo no perfil.", "🪪", "perfil-completo", 25, (e) => e.perfilCompleto),
  unica("explorador", "foto-perfil", "Rosto conhecido", "Coloque uma foto ou um avatar no perfil.", "📸", "selo-ouro", 25, (e) => e.temFoto),
  unica("explorador", "moldura", "Moldura de respeito", "Escolha uma moldura para o avatar.", "🖼️", "perfeccionista", 25, (e) => e.temMoldura),
  unica("explorador", "perfil-publico", "Portas abertas", "Deixe o seu perfil público.", "🌐", "embaixador", 25, (e) => e.perfilPublico),
  unica("explorador", "nota-dez", "Obra-prima", "Dê nota 10 a uma obra.", "💎", "obra-prima", 10, (e) => e.notaDez > 0),
  {
    id: "planejados-10",
    grupo: "explorador",
    nome: "Planos para o futuro",
    descricao: "Tenha 10 obras como Planejado.",
    emblema: "🗺️",
    icone: "curador",
    nivel: 1,
    xp: 25,
    progresso: (e) => ({ atual: e.planejados, meta: 10 }),
  },
  {
    id: "tres-formatos",
    grupo: "explorador",
    nome: "Viajante dos formatos",
    descricao: "Tenha anime, mangá e light novel na lista.",
    emblema: "🧭",
    icone: "desbravador",
    nivel: 2,
    xp: 50,
    progresso: (e) => ({ atual: [e.porTipo.ANIME, e.porTipo.MANGA, e.porTipo.NOVEL].filter((n) => n > 0).length, meta: 3 }),
  },
  ...degraus(
    "explorador",
    "conta",
    "veterano",
    [
      { meta: 30, nome: "Morador", emblema: "🏡" },
      { meta: 180, nome: "Meio ano de aventura", emblema: "🎂" },
      { meta: 365, nome: "Um ano no multiverso", emblema: "🎉" },
    ],
    (m) => `Tenha a conta há ${m} dias.`,
    (e) => e.diasDeConta,
  ).map((c, i) => ({ ...c, xp: [50, 100, 250][i] })),
  // Comunidade (16)
  ...degraus(
    "comunidade",
    "favoritos",
    "popular",
    [
      { meta: 1, nome: "Coração de fã", emblema: "❤️" },
      { meta: 5, nome: "Galeria de favoritos", emblema: "💞" },
      { meta: 10, nome: "Fã número um", emblema: "💘" },
      { meta: 25, nome: "Mural de ídolos", emblema: "🖼️" },
      { meta: 50, nome: "Fã-clube próprio", emblema: "💝" },
    ],
    (m) => `Favorite ${plural(m, "personagem", "personagens")}.`,
    (e) => e.favoritos,
  ),
  ...degraus(
    "comunidade",
    "estrelas",
    "avaliador-estrela",
    [
      { meta: 1, nome: "Primeira estrela", emblema: "🌟" },
      { meta: 10, nome: "Constelação", emblema: "✨" },
    ],
    (m) => `Dê estrelas a ${plural(m, "personagem", "personagens")}.`,
    (e) => e.personagensComNota,
  ).map((c, i) => ({ ...c, xp: [10, 50][i] })),
  ...degraus(
    "comunidade",
    "comentarios",
    "primeiro-comentario",
    [
      { meta: 1, nome: "Quebrando o gelo", emblema: "💭" },
      { meta: 10, nome: "Boa de papo", emblema: "🗨️" },
      { meta: 50, nome: "Debatedor", emblema: "🎙️" },
      { meta: 100, nome: "Voz do multiverso", emblema: "📢" },
    ],
    (m) => (m === 1 ? "Faça o primeiro comentário." : `Faça ${fmt(m)} comentários.`),
    (e) => e.comentarios,
  ),
  ...degraus(
    "comunidade",
    "amigos",
    "primeiro-amigo",
    [
      { meta: 1, nome: "Primeira amizade", emblema: "🤝" },
      { meta: 5, nome: "Grupo de aventura", emblema: "👥" },
      { meta: 10, nome: "Guilda formada", emblema: "🛡️" },
      { meta: 25, nome: "Popular", emblema: "🎊" },
      { meta: 50, nome: "Líder de clã", emblema: "🏯" },
    ],
    (m) => `Tenha ${plural(m, "amigo", "amigos")} no OtakuVerso.`,
    (e) => e.amigos,
  ),
  // ===== Fase 2 (08/12/2026): conquistas novas que o site já consegue medir. Ids novos. =====
  // Formatos
  meta("anime", "ovas-10", "Caçador de OVAs", "Complete 10 OVAs, ONAs ou especiais.", "cacador-joias", 100, 10, (e) => e.ovasCompletos),
  meta("anime", "filmes-5", "Sessão de cinema", "Dê nota a 5 filmes de anime.", "campeao-evento", 50, 5, (e) => e.filmesComNota),
  meta("manga", "one-shots-15", "One-shot hunter", "Tenha 15 one-shots na lista.", "leitor-avido", 50, 15, (e) => e.oneShots),
  ...degraus(
    "novel",
    "novels-completas",
    "mentor",
    [
      { meta: 1, nome: "Imersão literária", emblema: "📖" },
      { meta: 5, nome: "Sábio da torre", emblema: "🧙" },
    ],
    (m) => (m === 1 ? "Complete a primeira light novel." : `Complete ${fmt(m)} light novels.`),
    (e) => e.novelsCompletas,
  ).map((c, i) => ({ ...c, xp: [25, 100][i] })),
  meta("novel", "novels-iniciadas-20", "Leitor de prólogos", "Marque pelo menos 1 capítulo em 20 light novels diferentes.", "primeiro-envio", 50, 20, (e) => e.novelsIniciadas),
  meta("novel", "capitulos-novel-300", "Mestre das novels longas", "Marque 300 capítulos de light novel.", "biblioteca-cheia", 100, 300, (e) => e.capitulosNovel),
  // Maratonista
  meta("maratonista", "obra-longa", "Lenda dos 1000 episódios", "Complete um anime com mais de 500 episódios.", "viral", 250, 1, (e) => (e.obraLonga ? 1 : 0)),
  meta("maratonista", "zero-drop", "Zero drop", "Complete 10 animes sem nenhum anime abandonado na lista.", "membro-fiel", 100, 10, (e) => (e.animesAbandonados > 0 ? 0 : e.animesCompletos)),
  meta("maratonista", "em-andamento-10", "Agenda cheia", "Tenha 10 obras em andamento ao mesmo tempo.", "desafio-diario", 25, 10, (e) => e.emAndamento),
  // Crítico
  meta("critico", "notas-variadas", "Crítico equilibrado", "Dê nota a 25 obras usando pelo menos 7 notas diferentes.", "voz-comunidade", 50, 32, (e) => Math.min(e.comNota, 25) + Math.min(e.notasDiferentes, 7)),
  // Comunidade
  meta("comunidade", "quebra-gelo", "Quebra-gelo", "Seja a primeira pessoa a comentar numa obra.", "primeira-analise", 25, 1, (e) => e.primeiroAComentar),
  meta("comunidade", "spoilers-15", "Sem spoilers!", "Marque 15 comentários como spoiler.", "guardiao", 50, 15, (e) => e.comentariosSpoiler),
  meta("comunidade", "obras-comentadas-50", "Veterano dos debates", "Comente em 50 obras diferentes.", "conversador", 100, 50, (e) => e.obrasComentadas),
  meta("comunidade", "denuncias-5", "Guardião da ordem", "Denuncie 5 comentários que acabaram ocultados.", "revisao-impecavel", 50, 5, (e) => e.denunciasAceitas),
  // Explorador
  unica("explorador", "avatar-do-site", "Identidade original", "Use um dos avatares do OtakuVerso.", "🧝", "benfeitor", 10, (e) => e.avatarDoSite),
  unica("explorador", "top-10", "Top 10 otaku", "Fique entre os 10 primeiros do ranking da Comunidade (perfil público).", "🥇", "top-10", 250, (e) => e.posicaoRanking > 0 && e.posicaoRanking <= 10),
  meta("explorador", "numero-magico", "Número mágico", "Tenha exatamente 777 episódios ou 777 capítulos marcados.", "patrono", 100, 1, (e) => (e.episodios === 777 || e.capitulos === 777 ? 1 : 0), { secreta: true }),
  // Jogador
  meta("jogador", "conquistas-50", "Mestre das conquistas", "Libere 50 conquistas.", "nivel-50", 250, 50, (e) => e.conquistasLiberadas, { contaConquistas: true }),
  meta("jogador", "conquistas-100", "Divindade do OtakuVerso", "Libere 100 conquistas.", "nivel-100", 500, 100, (e) => e.conquistasLiberadas, { contaConquistas: true }),
  // ===== 200 conquistas (08/12/2026): Anime, Mangá e Light Novel separados. Ids novos. =====
  ...porTipo("ANIME"),
  ...porTipo("MANGA"),
  ...porTipo("NOVEL"),
  // Só de anime
  ...degraus(
    "anime",
    "anime-tv",
    "uniao-otaku",
    [
      { meta: 5, nome: "Temporada fechada", emblema: "📺" },
      { meta: 25, nome: "Grade de TV", emblema: "📺" },
      { meta: 50, nome: "Canal próprio", emblema: "📺" },
    ],
    (m) => `Complete ${fmt(m)} animes de TV.`,
    (e) => e.tvCompletos,
  ),
  ...degraus(
    "anime",
    "anime-filmes-completos",
    "campeao-evento",
    [
      { meta: 1, nome: "Primeira sessão", emblema: "🎬" },
      { meta: 10, nome: "Cinéfilo otaku", emblema: "🎬" },
      { meta: 25, nome: "Festival de cinema", emblema: "🎬" },
    ],
    (m) => (m === 1 ? "Complete um filme de anime." : `Complete ${fmt(m)} filmes de anime.`),
    (e) => e.filmesCompletos,
  ),
  meta("anime", "anime-tv-short-5", "Pílulas de anime", "Complete 5 animes curtos (TV Short).", "primeiro-passo", 25, 5, (e) => e.tvShortCompletos),
  meta("anime", "anime-ona-5", "Nascido na web", "Complete 5 ONAs.", "cacador-joias", 50, 5, (e) => e.onaCompletos),
  // Só de mangá
  ...degraus(
    "manga",
    "manga-capitulos",
    "devorador",
    [
      { meta: 50, nome: "Virando páginas", emblema: "📄" },
      { meta: 250, nome: "Leitor de bancas", emblema: "📄" },
      { meta: 500, nome: "Tankobon atrás de tankobon", emblema: "📄" },
      { meta: 2000, nome: "Devorador de mangás", emblema: "📄" },
      { meta: 10000, nome: "Lenda das bancas", emblema: "📄" },
    ],
    (m) => `Marque ${fmt(m)} capítulos de mangá lidos.`,
    (e) => e.capitulosManga,
  ),
  ...degraus(
    "manga",
    "manga-one-shot",
    "leitor-avido",
    [
      { meta: 1, nome: "Tiro certeiro", emblema: "🎯" },
      { meta: 5, nome: "Colecionador de one-shots", emblema: "🎯" },
    ],
    (m) => (m === 1 ? "Tenha um one-shot na lista." : `Tenha ${fmt(m)} one-shots na lista.`),
    (e) => e.oneShots,
  ).map((c, i) => ({ ...c, xp: [10, 25][i] })),
  meta("manga", "manga-longa-200", "Saga sem fim", "Complete um mangá com mais de 200 capítulos.", "viral", 100, 1, (e) => (e.mangaLonga ? 1 : 0)),
  // Só de light novel
  ...degraus(
    "novel",
    "novel-capitulos",
    "biblioteca-cheia",
    [
      { meta: 50, nome: "Primeiros volumes", emblema: "📜" },
      { meta: 100, nome: "Leitor de cabeceira", emblema: "📜" },
      { meta: 500, nome: "Noites em claro", emblema: "📜" },
      { meta: 1000, nome: "Mil capítulos de novel", emblema: "📜" },
      { meta: 2500, nome: "Sábio das web novels", emblema: "📜" },
    ],
    (m) => `Marque ${fmt(m)} capítulos de light novel lidos.`,
    (e) => e.capitulosNovel,
  ),
  meta("novel", "novel-longa-500", "Épico sem fim", "Complete uma light novel com mais de 500 capítulos.", "viral", 100, 1, (e) => (e.novelLonga ? 1 : 0)),
];

/** A próxima conquista da mesma escada (mostrada na janela de detalhes) */
export type ProximoDegrau = { nome: string; descricao: string; icone: IconeConquista; nivel: NivelMedalha; xp: number };

// export type ConquistaAvaliada = Omit<Conquista, "progresso"> & { atual: number; meta: number; liberada: boolean; resgatada: boolean }; // antes da janela de detalhes
export type ConquistaAvaliada = Omit<Conquista, "progresso"> & {
  atual: number;
  meta: number;
  liberada: boolean;
  resgatada: boolean;
  /** Janela de detalhes (08/12/2026): posição na escada (1 = primeiro degrau) e a próxima */
  degrau?: { posicao: number; total: number; proxima: ProximoDegrau | null };
};

/**
 * Todas as conquistas com o progresso do jogador, na ordem dos grupos.
 * resgatadas: ids das conquistas cujo XP já foi recebido.
 */
export function avaliarConquistas(e: Estatisticas, resgatadas: Iterable<string> = []): ConquistaAvaliada[] {
  const recebidas = new Set(resgatadas);
  // Fase 2 (08/12/2026): primeiro conta as conquistas comuns liberadas, para o "Mestre das Conquistas"
  const conquistasLiberadas = CONQUISTAS.filter((c) => !c.contaConquistas).filter((c) => {
    const p = c.progresso(e);
    return p.atual >= p.meta;
  }).length;
  const est = { ...e, conquistasLiberadas };
  // Escadas: a lista de cada uma, na ordem (para "degrau 3 de 10" e a próxima conquista)
  const escadas = new Map<string, Conquista[]>();
  for (const c of CONQUISTAS) if (c.escada) escadas.set(c.escada, [...(escadas.get(c.escada) ?? []), c]);
  return CONQUISTAS.map(({ progresso, ...c }) => {
    const p = progresso(est);
    const liberada = p.atual >= p.meta;
    const lista = c.escada ? escadas.get(c.escada) : undefined;
    let degrau: ConquistaAvaliada["degrau"];
    if (lista && lista.length > 1) {
      const i = lista.findIndex((x) => x.id === c.id);
      const prox = lista[i + 1];
      degrau = {
        posicao: i + 1,
        total: lista.length,
        proxima: prox ? { nome: prox.nome, descricao: prox.descricao, icone: prox.icone, nivel: prox.nivel, xp: prox.xp } : null,
      };
    }
    return { ...c, atual: Math.min(p.atual, p.meta), meta: p.meta, liberada, resgatada: liberada && recebidas.has(c.id), ...(degrau ? { degrau } : {}) };
  });
}

/** Liberadas primeiro (usado nas vitrines do perfil). */
export function liberadasPrimeiro(lista: ConquistaAvaliada[]) {
  return [...lista.filter((c) => c.liberada), ...lista.filter((c) => !c.liberada)];
}

/** Texto que vai junto do link ao compartilhar o perfil público (04/12/2026). O link entra no fim. */
export function mensagemConvite(nick: string, nivel: number, conquistas: number) {
  const c = conquistas === 1 ? "1 conquista" : `${conquistas} conquistas`;
  return `Olha meu perfil no OtakuVerso! 🪐 Sou ${nick}, nível ${nivel}, com ${c}. Vem ver minha lista de animes, mangás e light novels e cria o seu jogador também:`;
}
