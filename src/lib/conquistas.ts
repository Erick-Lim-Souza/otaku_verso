// Conquistas do jogador (04/12/2026). Calculadas na hora a partir da Minha Lista e do nível:
// não ficam guardadas no banco, então não precisam de SQL. Para criar uma conquista nova,
// basta acrescentar um item em CONQUISTAS (o id não pode mudar depois).
import { nivelDoXp } from "./jogador";
import type { TipoLista } from "./lista";

/** Números da Minha Lista usados pelas conquistas (vem de resumoDaLista). */
export type Estatisticas = {
  total: number;
  completos: number;
  comNota: number;
  xp: number;
  porTipo: Record<TipoLista, number>;
};

type Conquista = {
  id: string;
  nome: string;
  descricao: string;
  emblema: string;
  /** Quanto o jogador já tem e quanto precisa. Liberada quando atual >= meta. */
  progresso: (e: Estatisticas) => { atual: number; meta: number };
};

const conta = (meta: number, valor: (e: Estatisticas) => number) => (e: Estatisticas) => ({ atual: valor(e), meta });

export const CONQUISTAS: Conquista[] = [
  { id: "primeira-obra", nome: "Primeiro passo", descricao: "Adicione a primeira obra à lista.", emblema: "🌱", progresso: conta(1, (e) => e.total) },
  { id: "obras-10", nome: "Colecionador", descricao: "Tenha 10 obras na lista.", emblema: "📚", progresso: conta(10, (e) => e.total) },
  { id: "obras-50", nome: "Biblioteca viva", descricao: "Tenha 50 obras na lista.", emblema: "🏛️", progresso: conta(50, (e) => e.total) },
  { id: "obras-100", nome: "Guardião do Multiverso", descricao: "Tenha 100 obras na lista.", emblema: "🌌", progresso: conta(100, (e) => e.total) },
  { id: "completa-1", nome: "Missão cumprida", descricao: "Complete a primeira obra.", emblema: "✅", progresso: conta(1, (e) => e.completos) },
  { id: "completas-10", nome: "Maratonista", descricao: "Complete 10 obras.", emblema: "🏃", progresso: conta(10, (e) => e.completos) },
  { id: "completas-50", nome: "Lenda das maratonas", descricao: "Complete 50 obras.", emblema: "🏆", progresso: conta(50, (e) => e.completos) },
  { id: "nota-1", nome: "Primeira opinião", descricao: "Dê nota a uma obra.", emblema: "⭐", progresso: conta(1, (e) => e.comNota) },
  { id: "notas-10", nome: "Crítico", descricao: "Dê nota a 10 obras.", emblema: "🎖️", progresso: conta(10, (e) => e.comNota) },
  { id: "notas-50", nome: "Crítico lendário", descricao: "Dê nota a 50 obras.", emblema: "👑", progresso: conta(50, (e) => e.comNota) },
  { id: "anime-10", nome: "Otaku de animes", descricao: "Tenha 10 animes na lista.", emblema: "📺", progresso: conta(10, (e) => e.porTipo.ANIME) },
  { id: "manga-10", nome: "Leitor de mangás", descricao: "Tenha 10 mangás na lista.", emblema: "📖", progresso: conta(10, (e) => e.porTipo.MANGA) },
  { id: "novel-5", nome: "Devorador de novels", descricao: "Tenha 5 light novels na lista.", emblema: "📜", progresso: conta(5, (e) => e.porTipo.NOVEL) },
  {
    id: "tres-formatos",
    nome: "Viajante dos formatos",
    descricao: "Tenha anime, mangá e light novel na lista.",
    emblema: "🧭",
    progresso: conta(3, (e) => [e.porTipo.ANIME, e.porTipo.MANGA, e.porTipo.NOVEL].filter((n) => n > 0).length),
  },
  { id: "nivel-5", nome: "Aventureiro", descricao: "Chegue ao nível 5.", emblema: "⚔️", progresso: conta(5, (e) => nivelDoXp(e.xp).nivel) },
  { id: "nivel-10", nome: "Herói do OtakuVerso", descricao: "Chegue ao nível 10.", emblema: "🐉", progresso: conta(10, (e) => nivelDoXp(e.xp).nivel) },
];

export type ConquistaAvaliada = Omit<Conquista, "progresso"> & { atual: number; meta: number; liberada: boolean };

/** Todas as conquistas com o progresso do jogador; as liberadas vêm primeiro. */
export function avaliarConquistas(e: Estatisticas): ConquistaAvaliada[] {
  const lista = CONQUISTAS.map(({ progresso, ...c }) => {
    const p = progresso(e);
    return { ...c, atual: Math.min(p.atual, p.meta), meta: p.meta, liberada: p.atual >= p.meta };
  });
  return [...lista.filter((c) => c.liberada), ...lista.filter((c) => !c.liberada)];
}

/** Texto que vai junto do link ao compartilhar o perfil público (04/12/2026). O link entra no fim. */
export function mensagemConvite(nick: string, nivel: number, conquistas: number) {
  const c = conquistas === 1 ? "1 conquista" : `${conquistas} conquistas`;
  return `Olha meu perfil no OtakuVerso! 🪐 Sou ${nick}, nível ${nivel}, com ${c}. Vem ver minha lista de animes, mangás e light novels e cria o seu jogador também:`;
}
