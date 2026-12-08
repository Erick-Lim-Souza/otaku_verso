// Perfil público (04/12/2026): leituras no servidor. Só lê campos que podem aparecer para todos:
// nunca e-mail, data de nascimento, gênero nem preferências.
import { bancoConfigurado, prisma } from "./db";

/** true se o jogador ligou o perfil público. Sem a tabela (SQL 005 não rodado), conta como false. */
export async function perfilEhPublico(userId: string): Promise<boolean> {
  if (!bancoConfigurado) return false;
  try {
    return (await prisma.perfilPublico.count({ where: { userId } })) > 0;
  } catch (erro) {
    console.error("Falha ao ler o perfil público (o SQL 005 foi rodado?):", erro);
    return false;
  }
}

/** Dados que aparecem na página /jogador/[código]. */
export async function jogadorPorId(id: string) {
  if (!bancoConfigurado || !/^[A-Za-z0-9_-]{8,64}$/.test(id)) return null;
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, image: true, moldura: true, universo: true, raca: true, classe: true, createdAt: true },
  });
}

/** Obras da lista do jogador para o perfil público: as mais recentes de cada tipo. */
// antes: export async function listaPublica(userId: string, porTipo = 12) {
// 08/12/2026: verAdulto = false esconde as obras marcadas como +18 (quem visita não pode ver).
export async function listaPublica(userId: string, porTipo = 12, verAdulto = false) {
  const tipos = ["ANIME", "MANGA", "NOVEL"] as const;
  const grupos = await Promise.all(
    tipos.map((tipo) =>
      prisma.itemLista.findMany({
        where: { userId, tipo, status: { in: ["ATUAL", "COMPLETO"] }, ...(verAdulto ? {} : { adulto: false }) },
        orderBy: { updatedAt: "desc" },
        take: porTipo,
        select: { id: true, mediaId: true, tipo: true, titulo: true, capa: true, formato: true, status: true, nota: true },
      }),
    ),
  );
  return { ANIME: grupos[0], MANGA: grupos[1], NOVEL: grupos[2] };
}
