"use server";

// Conquistas (04/12/2026): receber o XP de uma conquista liberada, ou de todas de uma vez.
// O servidor sempre confere de novo se a conquista está mesmo liberada antes de dar o XP.
import { revalidatePath } from "next/cache";
import { sessaoAtual } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { conquistasDoJogador } from "@/lib/conquistas-servidor";
import type { IconeConquista, NivelMedalha } from "@/lib/medalhas";
import { notificarVarios } from "@/lib/notificacoes-servidor"; // sino (08/12/2026)

// export type ConquistaPendente = { id: string; nome: string; descricao: string; emblema: string; xp: number }; // antes das medalhas
export type ConquistaPendente = { id: string; nome: string; descricao: string; emblema: string; icone: IconeConquista; nivel: NivelMedalha; xp: number };

type Resultado = { ok: true; xp: number; xpTotal: number } | { ok: false; erro: string };

const SEM_TABELA = "As recompensas ainda estão sendo preparadas. Tente de novo mais tarde.";

function atualizarPaginas(userId: string) {
  revalidatePath("/conquistas");
  revalidatePath("/perfil");
  revalidatePath(`/jogador/${userId}`);
}

/** Conquistas liberadas cujo XP ainda não foi recebido: alimenta a janela "Conquista desbloqueada!" e o selo do menu. */
export async function minhasConquistasPendentes(): Promise<{ userId: string; pendentes: ConquistaPendente[] } | null> {
  const sessao = await sessaoAtual();
  if (!sessao) return null;
  const { conquistas } = await conquistasDoJogador(sessao.user.id);
  const pendentes = conquistas
    .filter((c) => c.liberada && !c.resgatada)
    .map(({ id, nome, descricao, emblema, icone, nivel, xp }) => ({ id, nome, descricao, emblema, icone, nivel, xp }));
  // Sino (08/12/2026): um aviso por conquista liberada; a chave impede repetir
  await notificarVarios(
    sessao.user.id,
    "CONQUISTA",
    pendentes.map((c) => ({ texto: `Conquista liberada: ${c.nome}. Receba ${c.xp} XP.`, link: "/conquistas", chave: `conquista:${c.id}` })),
  );
  return { userId: sessao.user.id, pendentes };
}

export async function resgatarConquista(id: string): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta para receber o XP." };
  const userId = sessao.user.id;
  const { conquistas, estatisticas } = await conquistasDoJogador(userId);
  const c = conquistas.find((x) => x.id === id);
  if (!c) return { ok: false, erro: "Conquista não encontrada." };
  if (!c.liberada) return { ok: false, erro: "Essa conquista ainda não foi liberada." };
  if (c.resgatada) return { ok: true, xp: 0, xpTotal: estatisticas.xp };
  try {
    await prisma.conquistaResgatada.create({ data: { userId, conquistaId: c.id, xp: c.xp } });
  } catch (erro) {
    // Dois cliques ao mesmo tempo: a chave (userId, conquistaId) impede receber duas vezes
    if ((erro as { code?: string }).code === "P2002") return { ok: true, xp: 0, xpTotal: estatisticas.xp };
    console.error("Falha ao receber o XP da conquista (o SQL 006 foi rodado?):", erro);
    return { ok: false, erro: SEM_TABELA };
  }
  atualizarPaginas(userId);
  return { ok: true, xp: c.xp, xpTotal: estatisticas.xp + c.xp };
}

export async function resgatarTodas(): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta para receber o XP." };
  const userId = sessao.user.id;
  const { conquistas, estatisticas } = await conquistasDoJogador(userId);
  const pendentes = conquistas.filter((c) => c.liberada && !c.resgatada);
  if (pendentes.length === 0) return { ok: true, xp: 0, xpTotal: estatisticas.xp };
  try {
    await prisma.conquistaResgatada.createMany({
      data: pendentes.map((c) => ({ userId, conquistaId: c.id, xp: c.xp })),
      skipDuplicates: true,
    });
  } catch (erro) {
    console.error("Falha ao receber o XP das conquistas (o SQL 006 foi rodado?):", erro);
    return { ok: false, erro: SEM_TABELA };
  }
  atualizarPaginas(userId);
  const xp = pendentes.reduce((a, c) => a + c.xp, 0);
  return { ok: true, xp, xpTotal: estatisticas.xp + xp };
}
