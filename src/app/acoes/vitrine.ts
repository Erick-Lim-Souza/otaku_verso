"use server";

// Vitrine do perfil (08/12/2026, SQL 009): capa, Top 5 obras e conquistas fixadas.
import { revalidatePath } from "next/cache";
import { sessaoAtual } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { capaPorId, POSICOES_CAPA } from "@/lib/capas";
import { conquistasDoJogador } from "@/lib/conquistas-servidor";
import { MAX_VITRINE } from "@/lib/vitrine";

type Resultado = { ok: true } | { ok: false; erro: string };

const ERRO_SALVAR = "Não foi possível salvar agora. Tente de novo.";

function atualizarPaginas(userId: string) {
  revalidatePath("/perfil");
  revalidatePath("/configuracoes");
  revalidatePath(`/jogador/${userId}`);
}

/** Escolhe a capa do perfil. capa = null tira a capa (volta ao visual de antes). */
export async function escolherCapa(capa: string | null, posicao = "center"): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta para mudar isso." };
  if (capa !== null && !capaPorId(capa)) return { ok: false, erro: "Capa desconhecida." };
  if (!(POSICOES_CAPA as readonly string[]).includes(posicao)) return { ok: false, erro: "Posição desconhecida." };
  const userId = sessao.user.id;
  try {
    if (capa === null) {
      await prisma.perfilCapa.deleteMany({ where: { userId } });
    } else {
      await prisma.perfilCapa.upsert({ where: { userId }, create: { userId, capa, posicao }, update: { capa, posicao } });
    }
  } catch (erro) {
    console.error("Falha ao salvar a capa:", erro);
    return { ok: false, erro: ERRO_SALVAR };
  }
  atualizarPaginas(userId);
  return { ok: true };
}

/** Salva o Top 5 de obras, na ordem. Só aceita obras que estão na Minha Lista do jogador. */
export async function salvarTopObras(mediaIds: number[]): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta para mudar isso." };
  const ids = [...new Set(mediaIds.filter((n) => Number.isInteger(n)))];
  if (ids.length > MAX_VITRINE) return { ok: false, erro: `Escolha no máximo ${MAX_VITRINE} obras.` };
  const userId = sessao.user.id;
  try {
    const itens = await prisma.itemLista.findMany({
      where: { userId, mediaId: { in: ids } },
      select: { mediaId: true, tipo: true, titulo: true, capa: true, formato: true, adulto: true },
    });
    if (itens.length !== ids.length) return { ok: false, erro: "Só dá para escolher obras que estão na sua Minha Lista." };
    const dados = ids.map((mediaId, i) => {
      const item = itens.find((x) => x.mediaId === mediaId)!;
      return { userId, posicao: i + 1, ...item };
    });
    await prisma.$transaction([prisma.obraFavorita.deleteMany({ where: { userId } }), prisma.obraFavorita.createMany({ data: dados })]);
  } catch (erro) {
    console.error("Falha ao salvar o Top 5 de obras:", erro);
    return { ok: false, erro: ERRO_SALVAR };
  }
  atualizarPaginas(userId);
  return { ok: true };
}

/** Fixa até 5 conquistas na vitrine, na ordem. Só aceita conquistas já liberadas. */
export async function salvarConquistasFixadas(conquistaIds: string[]): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta para mudar isso." };
  const ids = [...new Set(conquistaIds.filter((s) => typeof s === "string"))];
  if (ids.length > MAX_VITRINE) return { ok: false, erro: `Fixe no máximo ${MAX_VITRINE} conquistas.` };
  const userId = sessao.user.id;
  try {
    const { conquistas } = await conquistasDoJogador(userId);
    const liberadas = new Set(conquistas.filter((c) => c.liberada).map((c) => c.id));
    if (ids.some((id) => !liberadas.has(id))) return { ok: false, erro: "Só dá para fixar conquistas que você já liberou." };
    await prisma.$transaction([
      prisma.conquistaFixada.deleteMany({ where: { userId } }),
      prisma.conquistaFixada.createMany({ data: ids.map((conquistaId, i) => ({ userId, ordem: i + 1, conquistaId })) }),
    ]);
  } catch (erro) {
    console.error("Falha ao salvar as conquistas fixadas:", erro);
    return { ok: false, erro: ERRO_SALVAR };
  }
  atualizarPaginas(userId);
  return { ok: true };
}
