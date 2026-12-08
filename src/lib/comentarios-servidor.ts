// Comentários (04/12/2026, SQL 006): leituras no servidor. Sem a tabela ainda, a lista volta vazia.
import { bancoConfigurado, prisma } from "./db";
import { nivelDoXp } from "./jogador";
import { calcularXp } from "./lista";
import type { AlvoTipo } from "./comentarios";

export type ComentarioTela = {
  id: string;
  texto: string;
  spoiler: boolean;
  criadoEm: string; // ISO
  // moderador desde 08/12/2026 (selo "Moderador"); o e-mail do autor nunca vai para a tela
  autor: { id: string; nome: string; foto: string | null; classe: string | null; moldura: string | null; nivel: number; moderador: boolean };
  meu: boolean;
  denunciei: boolean;
};

/** Quem pode abrir /moderacao: e-mails em ADMIN_EMAILS (separados por vírgula). */
export function ehAdmin(email: string | null | undefined) {
  if (!email) return false;
  const lista = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return lista.includes(email.toLowerCase());
}

/** Nível de vários jogadores de uma vez (lista + conquistas recebidas), para mostrar ao lado do nick. */
export async function niveisDe(ids: string[]): Promise<Record<string, number>> {
  const niveis: Record<string, number> = {};
  if (!ids.length) return niveis;
  const [totais, completos, notas, recebido] = await Promise.all([
    prisma.itemLista.groupBy({ by: ["userId"], where: { userId: { in: ids } }, _count: { _all: true } }),
    prisma.itemLista.groupBy({ by: ["userId"], where: { userId: { in: ids }, status: "COMPLETO" }, _count: { _all: true } }),
    prisma.itemLista.groupBy({ by: ["userId"], where: { userId: { in: ids }, nota: { not: null } }, _count: { _all: true } }),
    prisma.conquistaResgatada.groupBy({ by: ["userId"], where: { userId: { in: ids } }, _sum: { xp: true } }).catch(() => []),
  ]);
  const de = <T extends { userId: string }>(lista: T[], id: string) => lista.find((l) => l.userId === id);
  for (const id of ids) {
    const xp =
      calcularXp({
        total: de(totais, id)?._count._all ?? 0,
        completos: de(completos, id)?._count._all ?? 0,
        comNota: de(notas, id)?._count._all ?? 0,
      }) + (de(recebido, id)?._sum.xp ?? 0);
    niveis[id] = nivelDoXp(xp).nivel;
  }
  return niveis;
}

export async function comentariosDe(alvoTipo: AlvoTipo, alvoId: number, meuId: string | null, limite = 50): Promise<ComentarioTela[]> {
  if (!bancoConfigurado) return [];
  try {
    const linhas = await prisma.comentario.findMany({
      where: { alvoTipo, alvoId, oculto: false },
      orderBy: { createdAt: "desc" },
      take: limite,
      select: {
        id: true,
        texto: true,
        spoiler: true,
        createdAt: true,
        // antes (08/12/2026): sem email; o email só serve para o selo de Moderador (ehAdmin) e não sai daqui
        user: { select: { id: true, name: true, image: true, classe: true, moldura: true, email: true } },
        denuncias: meuId ? { where: { userId: meuId }, select: { userId: true } } : false,
      },
    });
    const niveis = await niveisDe([...new Set(linhas.map((l) => l.user.id))]).catch(() => ({}) as Record<string, number>);
    return linhas.map((l) => ({
      id: l.id,
      texto: l.texto,
      spoiler: l.spoiler,
      criadoEm: l.createdAt.toISOString(),
      autor: { id: l.user.id, nome: l.user.name, foto: l.user.image, classe: l.user.classe, moldura: l.user.moldura, nivel: niveis[l.user.id] ?? 1, moderador: ehAdmin(l.user.email) },
      meu: l.user.id === meuId,
      denunciei: Array.isArray(l.denuncias) && l.denuncias.length > 0,
    }));
  } catch {
    return [];
  }
}
