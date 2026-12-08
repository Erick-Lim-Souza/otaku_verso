// Minha Lista: leituras feitas no servidor (páginas). Sempre filtradas pelo usuário logado.
import { bancoConfigurado, prisma } from "./db";
import { calcularXp, type ItemDaLista, type StatusLista, type TipoLista } from "./lista";

export async function itemDaObra(userId: string, mediaId: number): Promise<ItemDaLista | null> {
  if (!bancoConfigurado) return null;
  const item = await prisma.itemLista.findUnique({
    where: { userId_mediaId: { userId, mediaId } },
    select: { status: true, nota: true, progresso: true },
  });
  return item ? { status: item.status as StatusLista, nota: item.nota, progresso: item.progresso } : null;
}

export async function itensDaLista(userId: string, tipo: TipoLista) {
  return prisma.itemLista.findMany({ where: { userId, tipo }, orderBy: { updatedAt: "desc" } });
}

/** Nota OtakuVerso: média das notas (1 a 10) que os jogadores deram à obra, e quantas notas há. */
export async function notaOtakuverso(mediaId: number): Promise<{ media: number | null; total: number }> {
  if (!bancoConfigurado) return { media: null, total: 0 };
  const r = await prisma.itemLista.aggregate({
    where: { mediaId, nota: { not: null } },
    _avg: { nota: true },
    _count: { nota: true },
  });
  return { media: r._avg.nota, total: r._count.nota };
}

/** Contagens por tipo e por status, mais o XP calculado. */
export async function resumoDaLista(userId: string) {
  const vazio = { ANIME: 0, MANGA: 0, NOVEL: 0 } as Record<TipoLista, number>;
  // completos e comNota entram no retorno para as conquistas (04/12/2026)
  if (!bancoConfigurado) return { porTipo: vazio, porStatus: {} as Record<string, number>, xp: 0, xpLista: 0, total: 0, completos: 0, comNota: 0 };

  const [porTipo, porStatus, comNota] = await Promise.all([
    prisma.itemLista.groupBy({ by: ["tipo"], where: { userId }, _count: { _all: true } }),
    prisma.itemLista.groupBy({ by: ["tipo", "status"], where: { userId }, _count: { _all: true } }),
    prisma.itemLista.count({ where: { userId, nota: { not: null } } }),
  ]);

  const tipos = { ...vazio };
  for (const g of porTipo) tipos[g.tipo as TipoLista] = g._count._all;
  const status: Record<string, number> = {};
  for (const g of porStatus) status[`${g.tipo}:${g.status}`] = g._count._all;

  const total = Object.values(tipos).reduce((a, b) => a + b, 0);
  const completos = porStatus.filter((g) => g.status === "COMPLETO").reduce((a, g) => a + g._count._all, 0);
  // antes: return { porTipo: tipos, porStatus: status, xp: calcularXp({ total, completos, comNota }), total };
  // return { porTipo: tipos, porStatus: status, xp: calcularXp({ total, completos, comNota }), total, completos, comNota };
  // Desde 04/12/2026 o XP soma também o das conquistas já recebidas ("Receber XP").
  const xpLista = calcularXp({ total, completos, comNota });
  return { porTipo: tipos, porStatus: status, xp: xpLista + (await xpRecebido(userId)), xpLista, total, completos, comNota };
}

/** XP das conquistas já recebidas. Sem a tabela do SQL 006 ainda, conta 0 (o site continua funcionando). */
export async function xpRecebido(userId: string): Promise<number> {
  if (!bancoConfigurado) return 0;
  try {
    const r = await prisma.conquistaResgatada.aggregate({ where: { userId }, _sum: { xp: true } });
    return r._sum.xp ?? 0;
  } catch {
    return 0;
  }
}

/**
 * XP de vários jogadores de uma vez (08/12/2026): usado no card de Amigos para mostrar o nível de cada um.
 * Mesma conta de resumoDaLista (lista + conquistas recebidas), mas em 4 consultas para todos juntos.
 */
export async function xpDosJogadores(ids: string[]): Promise<Record<string, number>> {
  const xp: Record<string, number> = {};
  if (!bancoConfigurado || ids.length === 0) return xp;
  try {
    const [total, completos, comNota, recebido] = await Promise.all([
      prisma.itemLista.groupBy({ by: ["userId"], where: { userId: { in: ids } }, _count: { _all: true } }),
      prisma.itemLista.groupBy({ by: ["userId"], where: { userId: { in: ids }, status: "COMPLETO" }, _count: { _all: true } }),
      prisma.itemLista.groupBy({ by: ["userId"], where: { userId: { in: ids }, nota: { not: null } }, _count: { _all: true } }),
      prisma.conquistaResgatada.groupBy({ by: ["userId"], where: { userId: { in: ids } }, _sum: { xp: true } }).catch(() => []),
    ]);
    const contar = (linhas: { userId: string; _count: { _all: number } }[], id: string) => linhas.find((l) => l.userId === id)?._count._all ?? 0;
    for (const id of ids) {
      const daLista = calcularXp({ total: contar(total, id), completos: contar(completos, id), comNota: contar(comNota, id) });
      xp[id] = daLista + (recebido.find((r) => r.userId === id)?._sum.xp ?? 0);
    }
  } catch (erro) {
    console.error("Falha ao calcular o XP dos amigos:", erro);
  }
  return xp;
}
