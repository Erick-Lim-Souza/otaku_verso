// Vitrine do perfil (08/12/2026, SQL 009): leituras no servidor.
// Sem as tabelas do SQL 009 ainda, tudo volta vazio e o perfil mostra o visual de antes.
import { bancoConfigurado, prisma } from "./db";
import type { ObraDaVitrine } from "./vitrine";

export type Vitrine = {
  capa: string | null;
  posicaoCapa: string;
  obras: ObraDaVitrine[];
  fixadas: string[];
};

const VAZIA: Vitrine = { capa: null, posicaoCapa: "center", obras: [], fixadas: [] };

async function seguro<T>(fn: () => Promise<T>, padrao: T): Promise<T> {
  if (!bancoConfigurado) return padrao;
  try {
    return await fn();
  } catch (erro) {
    console.error("Falha ao ler a vitrine do perfil (o SQL 009 já foi rodado?):", erro);
    return padrao;
  }
}

/** Capa, Top 5 obras e conquistas fixadas de um jogador. */
export async function vitrineDe(userId: string): Promise<Vitrine> {
  const [capa, obras, fixadas] = await Promise.all([
    seguro(() => prisma.perfilCapa.findUnique({ where: { userId }, select: { capa: true, posicao: true } }), null),
    seguro(
      () =>
        prisma.obraFavorita.findMany({
          where: { userId },
          orderBy: { posicao: "asc" },
          select: { posicao: true, mediaId: true, tipo: true, titulo: true, capa: true, formato: true, adulto: true },
        }),
      [],
    ),
    seguro(() => prisma.conquistaFixada.findMany({ where: { userId }, orderBy: { ordem: "asc" }, select: { conquistaId: true } }), []),
  ]);
  return {
    capa: capa?.capa ?? VAZIA.capa,
    posicaoCapa: capa?.posicao ?? VAZIA.posicaoCapa,
    obras,
    fixadas: fixadas.map((f) => f.conquistaId),
  };
}

/** Obras da Minha Lista para escolher o Top 5 (as mais recentes primeiro). */
export async function obrasParaEscolher(userId: string) {
  return seguro(
    () =>
      prisma.itemLista.findMany({
        where: { userId },
        orderBy: { updatedAt: "desc" },
        take: 500,
        select: { mediaId: true, tipo: true, titulo: true, capa: true, formato: true, adulto: true },
      }),
    [],
  );
}
