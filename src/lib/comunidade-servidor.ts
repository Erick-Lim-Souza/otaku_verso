// Página Comunidade (04/12/2026): busca de jogadores, Top 100, destaques e comentários recentes.
// Só entram jogadores com perfil público. O e-mail nunca sai daqui: ele só serve para achar alguém
// quando é digitado completo e exato.
import { unstable_cache } from "next/cache";
import { consultar } from "./apis/anilist";
import { bancoConfigurado, prisma } from "./db";
import { niveisDe } from "./comentarios-servidor";
import { nivelDoXp } from "./jogador";
import { calcularXp } from "./lista";

export type JogadorCard = {
  id: string;
  nome: string;
  foto: string | null;
  classe: string | null;
  moldura: string | null;
  nivel: number;
  xp: number;
  conquistas: number;
};

const PUBLICO = { perfilPublico: { isNot: null } } as const;
const CAMPOS = { id: true, name: true, image: true, classe: true, moldura: true, createdAt: true } as const;

/** XP e conquistas recebidas de todos os jogadores com perfil público (mesma conta do nível). */
async function xpDosPublicos() {
  const filtro = { user: PUBLICO };
  const [totais, completos, notas, recebidas] = await Promise.all([
    prisma.itemLista.groupBy({ by: ["userId"], where: filtro, _count: { _all: true } }),
    prisma.itemLista.groupBy({ by: ["userId"], where: { ...filtro, status: "COMPLETO" }, _count: { _all: true } }),
    prisma.itemLista.groupBy({ by: ["userId"], where: { ...filtro, nota: { not: null } }, _count: { _all: true } }),
    prisma.conquistaResgatada.groupBy({ by: ["userId"], where: filtro, _sum: { xp: true }, _count: { _all: true } }).catch(() => []),
  ]);
  const mapa = (l: { userId: string; _count: { _all: number } }[]) => new Map(l.map((g) => [g.userId, g._count._all]));
  const t = mapa(totais);
  const c = mapa(completos);
  const n = mapa(notas);
  const r = new Map(recebidas.map((g) => [g.userId, { xp: g._sum.xp ?? 0, quantas: g._count._all }]));
  return (id: string) => ({
    xp: calcularXp({ total: t.get(id) ?? 0, completos: c.get(id) ?? 0, comNota: n.get(id) ?? 0 }) + (r.get(id)?.xp ?? 0),
    conquistas: r.get(id)?.quantas ?? 0,
  });
}

type Classificacao = {
  /** Todos os jogadores públicos, do maior XP para o menor: só id e XP, para achar a posição de alguém */
  ordem: { id: string; xp: number }[];
  top: JogadorCard[];
  maisConquistas: JogadorCard[];
};

/** Top 100 e "Mais conquistas". Recalculado no máximo a cada 10 minutos. */
export const classificacao = unstable_cache(
  async (): Promise<Classificacao> => {
    if (!bancoConfigurado) return { ordem: [], top: [], maisConquistas: [] };
    try {
      const [jogadores, dados] = await Promise.all([prisma.user.findMany({ where: PUBLICO, select: CAMPOS }), xpDosPublicos()]);
      const cards = jogadores.map((j) => {
        const d = dados(j.id);
        return {
          card: { id: j.id, nome: j.name, foto: j.image, classe: j.classe, moldura: j.moldura, nivel: nivelDoXp(d.xp).nivel, xp: d.xp, conquistas: d.conquistas },
          desde: j.createdAt.getTime(),
        };
      });
      // Mais XP primeiro; no empate, quem tem a conta há mais tempo
      cards.sort((a, b) => b.card.xp - a.card.xp || a.desde - b.desde);
      const maisConquistas = cards
        .filter((c) => c.card.conquistas > 0)
        .sort((a, b) => b.card.conquistas - a.card.conquistas || b.card.xp - a.card.xp)
        .slice(0, 8)
        .map((c) => c.card);
      return { ordem: cards.map((c) => ({ id: c.card.id, xp: c.card.xp })), top: cards.slice(0, 100).map((c) => c.card), maisConquistas };
    } catch (erro) {
      console.error("Falha ao montar o ranking da Comunidade:", erro);
      return { ordem: [], top: [], maisConquistas: [] };
    }
  },
  ["comunidade-classificacao-v1"],
  { revalidate: 600 },
);

/** Posição do jogador no ranking (1 = primeiro) e quanto XP falta para passar quem está logo acima. */
export function minhaPosicao(c: Classificacao, userId: string) {
  const i = c.ordem.findIndex((o) => o.id === userId);
  if (i < 0) return null;
  const acima = i > 0 ? c.ordem[i - 1] : null;
  return { posicao: i + 1, xp: c.ordem[i].xp, faltam: acima ? acima.xp - c.ordem[i].xp + 1 : 0, total: c.ordem.length };
}

/** Busca por nick (pedaço do nick, a partir de 2 letras) ou por e-mail completo e exato. Só perfis públicos. */
export async function buscarJogadores(termo: string): Promise<JogadorCard[]> {
  const q = termo.trim().slice(0, 100);
  if (!bancoConfigurado || q.length < 2) return [];
  try {
    const porEmail = q.includes("@");
    if (porEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(q)) return [];
    const achados = await prisma.user.findMany({
      where: porEmail ? { ...PUBLICO, email: { equals: q, mode: "insensitive" } } : { ...PUBLICO, name: { contains: q, mode: "insensitive" } },
      orderBy: { name: "asc" },
      take: 20,
      select: CAMPOS, // sem e-mail
    });
    const niveis = await niveisDe(achados.map((a) => a.id)).catch(() => ({}) as Record<string, number>);
    return achados.map((a) => ({ id: a.id, nome: a.name, foto: a.image, classe: a.classe, moldura: a.moldura, nivel: niveis[a.id] ?? 1, xp: 0, conquistas: 0 }));
  } catch (erro) {
    console.error("Falha na busca de jogadores:", erro);
    return [];
  }
}

/** Os perfis públicos mais novos ("Novos no multiverso"). */
export async function novosJogadores(limite = 8): Promise<JogadorCard[]> {
  if (!bancoConfigurado) return [];
  try {
    const novos = await prisma.user.findMany({ where: PUBLICO, orderBy: { createdAt: "desc" }, take: limite, select: CAMPOS });
    const niveis = await niveisDe(novos.map((n) => n.id)).catch(() => ({}) as Record<string, number>);
    return novos.map((a) => ({ id: a.id, nome: a.name, foto: a.image, classe: a.classe, moldura: a.moldura, nivel: niveis[a.id] ?? 1, xp: 0, conquistas: 0 }));
  } catch {
    return [];
  }
}

export type ComentarioRecente = {
  id: string;
  texto: string;
  spoiler: boolean;
  criadoEm: string;
  alvoTipo: string;
  alvoId: number;
  alvoNome: string;
  autor: { id: string; nome: string; foto: string | null; classe: string | null; moldura: string | null; nivel: number };
};

/** Nomes das obras e personagens comentados (uma consulta só na AniList). */
async function nomesDosAlvos(obras: number[], personagens: number[]) {
  const nomes = new Map<string, string>();
  if (!obras.length && !personagens.length) return nomes;
  try {
    const r = await consultar<{
      m: { media: { id: number; title: { userPreferred: string } }[] };
      c: { characters: { id: number; name: { userPreferred: string } }[] };
    }>(
      `query ($m: [Int], $c: [Int]) {
        m: Page(perPage: 50) { media(id_in: $m) { id title { userPreferred } } }
        c: Page(perPage: 50) { characters(id_in: $c) { id name { userPreferred } } }
      }`,
      { m: obras.length ? obras : [0], c: personagens.length ? personagens : [0] },
    );
    for (const m of r.m.media) nomes.set(`O${m.id}`, m.title.userPreferred);
    for (const c of r.c.characters) nomes.set(`P${c.id}`, c.name.userPreferred);
  } catch {
    /* sem a AniList: mostra um nome genérico */
  }
  return nomes;
}

/** Últimos comentários do site (os escondidos por denúncia ficam de fora). */
export async function comentariosRecentes(limite = 20): Promise<ComentarioRecente[]> {
  if (!bancoConfigurado) return [];
  try {
    const linhas = await prisma.comentario.findMany({
      where: { oculto: false },
      orderBy: { createdAt: "desc" },
      take: limite,
      select: {
        id: true,
        texto: true,
        spoiler: true,
        createdAt: true,
        alvoTipo: true,
        alvoId: true,
        user: { select: { id: true, name: true, image: true, classe: true, moldura: true } },
      },
    });
    const obras = [...new Set(linhas.filter((l) => l.alvoTipo !== "PERSONAGEM").map((l) => l.alvoId))];
    const personagens = [...new Set(linhas.filter((l) => l.alvoTipo === "PERSONAGEM").map((l) => l.alvoId))];
    const [nomes, niveis] = await Promise.all([
      nomesDosAlvos(obras, personagens),
      niveisDe([...new Set(linhas.map((l) => l.user.id))]).catch(() => ({}) as Record<string, number>),
    ]);
    const generico: Record<string, string> = { ANIME: "um anime", MANGA: "um mangá", NOVEL: "uma light novel", PERSONAGEM: "um personagem" };
    return linhas.map((l) => ({
      id: l.id,
      texto: l.texto,
      spoiler: l.spoiler,
      criadoEm: l.createdAt.toISOString(),
      alvoTipo: l.alvoTipo,
      alvoId: l.alvoId,
      alvoNome: nomes.get(`${l.alvoTipo === "PERSONAGEM" ? "P" : "O"}${l.alvoId}`) ?? generico[l.alvoTipo] ?? "uma obra",
      autor: { id: l.user.id, nome: l.user.name, foto: l.user.image, classe: l.user.classe, moldura: l.user.moldura, nivel: niveis[l.user.id] ?? 1 },
    }));
  } catch {
    return [];
  }
}
