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
};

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
};

export const GRUPOS = [
  { id: "colecionador", nome: "Colecionador", descricao: "Obras na sua lista" },
  { id: "maratonista", nome: "Maratonista", descricao: "Obras completas" },
  { id: "critico", nome: "Crítico", descricao: "Notas dadas" },
  { id: "formatos", nome: "Anime, mangá e novel", descricao: "Cada formato na lista" },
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
  return xp >= 100 ? 3 : xp >= 50 ? 2 : 1;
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
    xp: xpDoDegrau(i, passos.length),
    progresso: (e) => ({ atual: valor(e), meta: p.meta }),
  }));
}

const plural = (n: number, um: string, varios: string) => (n === 1 ? `${fmt(n)} ${um}` : `${fmt(n)} ${varios}`);

/** Uma conquista de sim ou não (perfil completo, foto...). */
function unica(grupo: GrupoId, id: string, nome: string, descricao: string, emblema: string, icone: IconeConquista, xp: number, feito: (e: Estatisticas) => boolean): Conquista {
  return { id, grupo, nome, descricao, emblema, icone, nivel: molduraDoXp(xp), xp, progresso: (e) => ({ atual: feito(e) ? 1 : 0, meta: 1 }) };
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
    "formatos",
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
    "formatos",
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
    "formatos",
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
];

export type ConquistaAvaliada = Omit<Conquista, "progresso"> & { atual: number; meta: number; liberada: boolean; resgatada: boolean };

/**
 * Todas as conquistas com o progresso do jogador, na ordem dos grupos.
 * resgatadas: ids das conquistas cujo XP já foi recebido.
 */
export function avaliarConquistas(e: Estatisticas, resgatadas: Iterable<string> = []): ConquistaAvaliada[] {
  const recebidas = new Set(resgatadas);
  return CONQUISTAS.map(({ progresso, ...c }) => {
    const p = progresso(e);
    const liberada = p.atual >= p.meta;
    return { ...c, atual: Math.min(p.atual, p.meta), meta: p.meta, liberada, resgatada: liberada && recebidas.has(c.id) };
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
