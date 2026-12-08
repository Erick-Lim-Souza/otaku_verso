"use server";

// Amizade (04/12/2026): pedir, aceitar, recusar e desfazer.
// Só dá para pedir amizade a quem deixou o perfil público.
import { revalidatePath } from "next/cache";
import { contarPedidos, relacaoCom, type Relacao } from "@/lib/amizade-servidor";
import { sessaoAtual } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { perfilEhPublico } from "@/lib/jogador-publico";
import { notificar } from "@/lib/notificacoes-servidor"; // sino (08/12/2026)

type Resultado = { ok: true; relacao: Relacao } | { ok: false; erro: string };

const SEM_TABELA = "As amizades ainda estão sendo preparadas. Tente de novo mais tarde.";
/** Pedidos enviados que ainda esperam resposta: um limite contra quem sai pedindo para todo mundo */
const MAXIMO_PENDENTES = 50;

function atualizar(...ids: string[]) {
  revalidatePath("/perfil");
  for (const id of ids) revalidatePath(`/jogador/${id}`);
}

export async function pedirAmizade(paraId: string): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta para adicionar amigos." };
  const meuId = sessao.user.id;
  if (typeof paraId !== "string" || paraId === meuId) return { ok: false, erro: "Jogador inválido." };
  if (!(await perfilEhPublico(paraId))) return { ok: false, erro: "Este jogador não está com o perfil público." };

  try {
    const atual = await relacaoCom(meuId, paraId);
    if (atual.relacao === "amigos" || atual.relacao === "enviada") return { ok: true, relacao: atual.relacao };
    if (atual.relacao === "recebida" && atual.id) {
      // A outra pessoa já tinha pedido: aceitar de uma vez
      await prisma.amizade.update({ where: { id: atual.id }, data: { status: "ACEITA" } });
      await notificar(paraId, "AMIZADE_ACEITA", `${sessao.user.name} aceitou o seu pedido de amizade.`, { link: "/perfil" });
      atualizar(meuId, paraId);
      return { ok: true, relacao: "amigos" };
    }
    const pendentes = await prisma.amizade.count({ where: { deId: meuId, status: "PENDENTE" } });
    if (pendentes >= MAXIMO_PENDENTES) return { ok: false, erro: "Você já tem muitos pedidos esperando resposta. Aguarde alguns serem aceitos." };
    await prisma.amizade.create({ data: { deId: meuId, paraId } });
    await notificar(paraId, "AMIZADE_PEDIDO", `${sessao.user.name} quer ser seu amigo.`, { link: "/perfil" });
  } catch (erro) {
    if ((erro as { code?: string }).code === "P2002") return { ok: true, relacao: "enviada" };
    console.error("Falha ao pedir amizade (o SQL 006 foi rodado?):", erro);
    return { ok: false, erro: SEM_TABELA };
  }
  atualizar(meuId, paraId);
  return { ok: true, relacao: "enviada" };
}

export async function responderPedido(amizadeId: string, aceitar: boolean): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta." };
  const meuId = sessao.user.id;
  try {
    const a = await prisma.amizade.findUnique({ where: { id: String(amizadeId) }, select: { id: true, deId: true, paraId: true, status: true } });
    if (!a || a.paraId !== meuId || a.status !== "PENDENTE") return { ok: false, erro: "Esse pedido não existe mais." };
    if (aceitar) {
      await prisma.amizade.update({ where: { id: a.id }, data: { status: "ACEITA" } });
      await notificar(a.deId, "AMIZADE_ACEITA", `${sessao.user.name} aceitou o seu pedido de amizade.`, { link: "/perfil" });
    } else await prisma.amizade.delete({ where: { id: a.id } });
    atualizar(meuId, a.deId);
    return { ok: true, relacao: aceitar ? "amigos" : "nenhuma" };
  } catch (erro) {
    console.error("Falha ao responder o pedido de amizade:", erro);
    return { ok: false, erro: SEM_TABELA };
  }
}

/** Desfaz a amizade, ou cancela o pedido que eu enviei. */
export async function desfazerAmizade(outroId: string): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta." };
  const meuId = sessao.user.id;
  try {
    await prisma.amizade.deleteMany({
      where: { OR: [{ deId: meuId, paraId: String(outroId) }, { deId: String(outroId), paraId: meuId }] },
    });
  } catch (erro) {
    console.error("Falha ao desfazer a amizade:", erro);
    return { ok: false, erro: SEM_TABELA };
  }
  atualizar(meuId, String(outroId));
  return { ok: true, relacao: "nenhuma" };
}

/** Quantos pedidos de amizade estão esperando (selo no menu da conta). */
export async function meusPedidosDeAmizade(): Promise<number> {
  const sessao = await sessaoAtual();
  return sessao ? contarPedidos(sessao.user.id) : 0;
}
