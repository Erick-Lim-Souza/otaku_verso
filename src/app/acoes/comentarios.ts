"use server";

// Comentários em obras e personagens (04/12/2026): comentar, apagar o próprio, denunciar e moderar.
// Regras: precisa estar logado, até 500 caracteres, sem links, sem palavras bloqueadas,
// 1 comentário a cada 30 s e no máximo 30 por dia. 3 denúncias escondem o comentário para revisão.
import { revalidatePath } from "next/cache";
import { sessaoAtual } from "@/lib/auth";
import { ALVOS, DENUNCIAS_PARA_OCULTAR, INTERVALO_SEGUNDOS, MAXIMO_POR_DIA, rotaDoAlvo, validarComentario, type AlvoTipo } from "@/lib/comentarios";
import { ehAdmin } from "@/lib/comentarios-servidor";
import { prisma } from "@/lib/db";
import { notificar } from "@/lib/notificacoes-servidor"; // sino (08/12/2026)

type Resultado = { ok: true } | { ok: false; erro: string };

const SEM_TABELA = "Os comentários ainda estão sendo preparados. Tente de novo mais tarde.";

export async function comentar(alvoTipo: AlvoTipo, alvoId: number, texto: string, spoiler: boolean): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta para comentar." };
  if (!ALVOS.includes(alvoTipo) || !Number.isInteger(alvoId) || alvoId <= 0) return { ok: false, erro: "Página inválida." };
  const erro = validarComentario(String(texto ?? ""));
  if (erro) return { ok: false, erro };
  const userId = sessao.user.id;

  try {
    const agora = Date.now();
    const [ultimo, hoje] = await Promise.all([
      prisma.comentario.findFirst({ where: { userId }, orderBy: { createdAt: "desc" }, select: { createdAt: true } }),
      prisma.comentario.count({ where: { userId, createdAt: { gte: new Date(agora - 24 * 60 * 60 * 1000) } } }),
    ]);
    if (ultimo) {
      const passou = (agora - ultimo.createdAt.getTime()) / 1000;
      if (passou < INTERVALO_SEGUNDOS) return { ok: false, erro: `Calma! Espere ${Math.ceil(INTERVALO_SEGUNDOS - passou)} segundos para comentar de novo.` };
    }
    if (hoje >= MAXIMO_POR_DIA) return { ok: false, erro: `Você chegou ao limite de ${MAXIMO_POR_DIA} comentários por dia. Volte amanhã!` };

    await prisma.comentario.create({ data: { userId, alvoTipo, alvoId, texto: String(texto).trim(), spoiler: Boolean(spoiler) } });
  } catch (e) {
    console.error("Falha ao comentar (o SQL 006 foi rodado?):", e);
    return { ok: false, erro: SEM_TABELA };
  }
  revalidatePath(rotaDoAlvo(alvoTipo, alvoId));
  return { ok: true };
}

/** Menu da conta (08/12/2026): mostra o link "Moderação" só para quem modera. Devolve só sim ou não. */
export async function souModerador(): Promise<boolean> {
  const sessao = await sessaoAtual();
  return Boolean(sessao && ehAdmin(sessao.user.email));
}

/** O autor apaga o próprio comentário (a moderação também pode). */
export async function apagarComentario(id: string): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta." };
  try {
    const c = await prisma.comentario.findUnique({ where: { id: String(id) }, select: { userId: true, alvoTipo: true, alvoId: true } });
    if (!c) return { ok: true };
    if (c.userId !== sessao.user.id && !ehAdmin(sessao.user.email)) return { ok: false, erro: "Você só pode apagar os seus comentários." };
    await prisma.comentario.delete({ where: { id: String(id) } });
    revalidatePath(rotaDoAlvo(c.alvoTipo, c.alvoId));
    return { ok: true };
  } catch (e) {
    console.error("Falha ao apagar o comentário:", e);
    return { ok: false, erro: SEM_TABELA };
  }
}

export async function denunciarComentario(id: string): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta para denunciar." };
  const userId = sessao.user.id;
  try {
    const c = await prisma.comentario.findUnique({ where: { id: String(id) }, select: { id: true, userId: true, revisado: true, alvoTipo: true, alvoId: true } });
    if (!c) return { ok: false, erro: "Esse comentário não existe mais." };
    if (c.userId === userId) return { ok: false, erro: "Você não pode denunciar o próprio comentário." };
    await prisma.comentarioDenuncia.upsert({
      where: { comentarioId_userId: { comentarioId: c.id, userId } },
      create: { comentarioId: c.id, userId },
      update: {},
    });
    // 3 denúncias: some na hora e vai para a moderação (se a moderação já restaurou, não esconde de novo)
    const total = await prisma.comentarioDenuncia.count({ where: { comentarioId: c.id } });
    if (total >= DENUNCIAS_PARA_OCULTAR && !c.revisado) {
      await prisma.comentario.update({ where: { id: c.id }, data: { oculto: true } });
      revalidatePath(rotaDoAlvo(c.alvoTipo, c.alvoId));
    }
    revalidatePath("/moderacao");
    return { ok: true };
  } catch (e) {
    console.error("Falha ao denunciar o comentário:", e);
    return { ok: false, erro: SEM_TABELA };
  }
}

/** /moderacao: Remover (some para sempre da página) ou Restaurar (volta e não é escondido de novo por denúncias). */
export async function moderarComentario(id: string, acao: "remover" | "restaurar"): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao || !ehAdmin(sessao.user.email)) return { ok: false, erro: "Só a moderação pode fazer isso." };
  try {
    const c = await prisma.comentario.update({
      where: { id: String(id) },
      data: acao === "remover" ? { oculto: true, revisado: true } : { oculto: false, revisado: true },
      select: { alvoTipo: true, alvoId: true, userId: true },
    });
    if (acao === "remover") {
      await notificar(c.userId, "MODERACAO", "Um comentário seu foi removido pela moderação.", {
        link: rotaDoAlvo(c.alvoTipo, c.alvoId),
      });
    }
    revalidatePath(rotaDoAlvo(c.alvoTipo, c.alvoId));
    revalidatePath("/moderacao");
    return { ok: true };
  } catch (e) {
    console.error("Falha ao moderar o comentário:", e);
    return { ok: false, erro: "Não foi possível salvar agora." };
  }
}
