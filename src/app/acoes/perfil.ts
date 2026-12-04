"use server";

// Perfil público (04/12/2026): liga e desliga a página /jogador/[código] do próprio jogador.
import { revalidatePath } from "next/cache";
import { sessaoAtual } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { avaliarConquistas } from "@/lib/conquistas";
import { nivelDoXp } from "@/lib/jogador";
import { resumoDaLista } from "@/lib/lista-servidor";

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
  const r = await resumoDaLista(sessao.user.id);
  const conquistas = avaliarConquistas({ ...r }).filter((c) => c.liberada).length;
  return { nivel: nivelDoXp(r.xp).nivel, xp: r.xp, conquistas };
}