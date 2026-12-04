// Personagens favoritos e estrelas (04/12/2026, SQL 006). Leituras no servidor.
// Sem a tabela personagem_favorito ainda, tudo volta vazio e as páginas continuam funcionando.
import { bancoConfigurado, prisma } from "./db";

export type MeuPersonagem = { favorito: boolean; nota: number | null };

export async function meuPersonagem(userId: string, personagemId: number): Promise<MeuPersonagem | null> {
  if (!bancoConfigurado) return null;
  try {
    const r = await prisma.personagemFavorito.findUnique({
      where: { userId_personagemId: { userId, personagemId } },
      select: { favorito: true, nota: true },
    });
    return r;
  } catch {
    return null;
  }
}

/** "Nota dos fãs": média das estrelas (1 a 5) dos jogadores, quantas estrelas e quantos favoritaram. */
export async function notaDosFas(personagemId: number): Promise<{ media: number | null; total: number; favoritos: number }> {
  if (!bancoConfigurado) return { media: null, total: 0, favoritos: 0 };
  try {
    const [r, favoritos] = await Promise.all([
      prisma.personagemFavorito.aggregate({ where: { personagemId, nota: { not: null } }, _avg: { nota: true }, _count: { nota: true } }),
      prisma.personagemFavorito.count({ where: { personagemId, favorito: true } }),
    ]);
    return { media: r._avg.nota, total: r._count.nota, favoritos };
  } catch {
    return { media: null, total: 0, favoritos: 0 };
  }
}

/** Personagens que o jogador favoritou (os mais recentes primeiro), para o Perfil e o perfil público. */
export async function favoritosDoJogador(userId: string, limite = 24) {
  if (!bancoConfigurado) return [];
  try {
    return await prisma.personagemFavorito.findMany({
      where: { userId, favorito: true },
      orderBy: { updatedAt: "desc" },
      take: limite,
      select: { personagemId: true, nome: true, imagem: true, nota: true },
    });
  } catch {
    return [];
  }
}
