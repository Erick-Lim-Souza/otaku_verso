// Amizades (04/12/2026, SQL 006). Leituras no servidor; sem a tabela ainda, tudo volta vazio.
// Uma amizade é uma linha só: "de" pediu para "para". PENDENTE até "para" aceitar; ACEITA depois.
import { bancoConfigurado, prisma } from "./db";

export type Relacao = "nenhuma" | "enviada" | "recebida" | "amigos";

const JOGADOR = { id: true, name: true, image: true, classe: true, moldura: true } as const;

export type JogadorResumo = { id: string; name: string; image: string | null; classe: string | null; moldura: string | null };

async function seguro<T>(fn: () => Promise<T>, padrao: T): Promise<T> {
  if (!bancoConfigurado) return padrao;
  try {
    return await fn();
  } catch {
    return padrao;
  }
}

/** Como eu estou em relação a outro jogador. */
export async function relacaoCom(meuId: string, outroId: string): Promise<{ relacao: Relacao; id: string | null }> {
  return seguro(async () => {
    const a = await prisma.amizade.findFirst({
      where: { OR: [{ deId: meuId, paraId: outroId }, { deId: outroId, paraId: meuId }] },
      select: { id: true, deId: true, status: true },
    });
    if (!a) return { relacao: "nenhuma" as Relacao, id: null };
    if (a.status === "ACEITA") return { relacao: "amigos" as Relacao, id: a.id };
    return { relacao: (a.deId === meuId ? "enviada" : "recebida") as Relacao, id: a.id };
  }, { relacao: "nenhuma", id: null });
}

/** Pedidos de amizade que chegaram para mim e ainda não respondi. */
export async function pedidosRecebidos(userId: string): Promise<{ id: string; de: JogadorResumo }[]> {
  return seguro(
    () =>
      prisma.amizade.findMany({
        where: { paraId: userId, status: "PENDENTE" },
        orderBy: { createdAt: "desc" },
        take: 50,
        select: { id: true, de: { select: JOGADOR } },
      }),
    [],
  );
}

export async function contarPedidos(userId: string): Promise<number> {
  return seguro(() => prisma.amizade.count({ where: { paraId: userId, status: "PENDENTE" } }), 0);
}

/** Amigos do jogador. soPublicos: no perfil público só aparecem amigos que também têm perfil público. */
export async function amigosDe(userId: string, { limite = 60, soPublicos = false } = {}): Promise<JogadorResumo[]> {
  return seguro(async () => {
    const filtro = soPublicos ? { perfilPublico: { isNot: null } } : {};
    const linhas = await prisma.amizade.findMany({
      where: {
        status: "ACEITA",
        OR: [
          { deId: userId, para: filtro },
          { paraId: userId, de: filtro },
        ],
      },
      orderBy: { updatedAt: "desc" },
      take: limite,
      select: { deId: true, de: { select: JOGADOR }, para: { select: JOGADOR } },
    });
    return linhas.map((l) => (l.deId === userId ? l.para : l.de));
  }, []);
}
