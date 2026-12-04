"use server";

// Perfil público (04/12/2026): liga e desliga a página /jogador/[código] do próprio jogador.
import { revalidatePath } from "next/cache";
import { sessaoAtual } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { conquistasDoJogador } from "@/lib/conquistas-servidor";
import { nivelDoXp } from "@/lib/jogador";

type Resultado = { ok: true } | { ok: false; erro: string };

export async function definirPerfilPublico(publico: boolean): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta para mudar isso." };
  const userId = sessao.user.id;
  try {
    if (publico) {
      await prisma.perfilPublico.upsert({ where: { userId }, create: { userId }, update: {} });
    } else {
      await prisma.perfilPublico.deleteMany({ where: { userId } });
    }
  } catch (erro) {
    console.error("Falha ao mudar o perfil público:", erro);
    return { ok: false, erro: "Não foi possível salvar agora. Tente de novo." };
  }
  revalidatePath("/perfil");
  revalidatePath("/configuracoes");
  revalidatePath(`/jogador/${userId}`);
  return { ok: true };
}

/** Nível, XP e conquistas do jogador logado: usado pelas janelas "Bem-vindo de volta" e pelo compartilhar. */
export async function meuResumo(): Promise<{ nivel: number; xp: number; conquistas: number } | null> {
  const sessao = await sessaoAtual();
  if (!sessao) return null;
  // antes (16 conquistas, só da lista): avaliarConquistas({ ...r }) com r = resumoDaLista(...)
  const { conquistas: todas, estatisticas } = await conquistasDoJogador(sessao.user.id);
  const conquistas = todas.filter((c) => c.liberada).length;
  return { nivel: nivelDoXp(estatisticas.xp).nivel, xp: estatisticas.xp, conquistas };
}