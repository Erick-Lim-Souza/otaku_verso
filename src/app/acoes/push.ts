"use server";

// Notificações no aparelho (08/12/2026): salvar e remover o aparelho, e mandar um teste.
// Cada pessoa só mexe nos próprios aparelhos.
import { sessaoAtual } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { enviarPush, pushConfigurado } from "@/lib/push-servidor";

type Resultado = { ok: true } | { ok: false; erro: string };

const SEM_TABELA = "As notificações no aparelho ainda estão sendo preparadas. Tente de novo mais tarde.";
const SEM_CHAVES = "As notificações no aparelho ainda não foram ligadas no site.";
const MAXIMO_APARELHOS = 10;

type InscricaoNavegador = { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };

/** Guarda o aparelho que aceitou receber notificações. */
export async function salvarAparelho(inscricao: InscricaoNavegador, aparelho: string): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta." };
  if (!pushConfigurado) return { ok: false, erro: SEM_CHAVES };
  // Nunca confiar no navegador: endpoint precisa ser https e as chaves precisam existir
  const endpoint = typeof inscricao?.endpoint === "string" ? inscricao.endpoint : "";
  const p256dh = typeof inscricao?.keys?.p256dh === "string" ? inscricao.keys.p256dh : "";
  const auth = typeof inscricao?.keys?.auth === "string" ? inscricao.keys.auth : "";
  if (!/^https:\/\//.test(endpoint) || endpoint.length > 1000 || !p256dh || !auth || p256dh.length > 200 || auth.length > 100) {
    return { ok: false, erro: "Este aparelho mandou dados inválidos." };
  }
  const userId = sessao.user.id;
  try {
    const total = await prisma.pushInscricao.count({ where: { userId } });
    if (total >= MAXIMO_APARELHOS) {
      // Muitos aparelhos: apaga o mais antigo para caber o novo
      const antigo = await prisma.pushInscricao.findFirst({ where: { userId }, orderBy: { createdAt: "asc" }, select: { id: true } });
      if (antigo) await prisma.pushInscricao.delete({ where: { id: antigo.id } });
    }
    await prisma.pushInscricao.upsert({
      where: { endpoint },
      create: { userId, endpoint, p256dh, auth, aparelho: String(aparelho).slice(0, 60) || null },
      update: { userId, p256dh, auth, aparelho: String(aparelho).slice(0, 60) || null },
    });
    return { ok: true };
  } catch (erro) {
    console.error("Falha ao salvar o aparelho (o SQL 008 foi rodado?):", erro);
    return { ok: false, erro: SEM_TABELA };
  }
}

/** Tira o aparelho (botão Desativar). */
export async function removerAparelho(endpoint: string): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta." };
  try {
    await prisma.pushInscricao.deleteMany({ where: { userId: sessao.user.id, endpoint: String(endpoint) } });
    return { ok: true };
  } catch (erro) {
    console.error("Falha ao remover o aparelho:", erro);
    return { ok: false, erro: SEM_TABELA };
  }
}

/** Manda uma notificação de teste para os aparelhos da pessoa. */
export async function testarAparelho(): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta." };
  if (!pushConfigurado) return { ok: false, erro: SEM_CHAVES };
  const enviados = await enviarPush(sessao.user.id, {
    titulo: "OtakuVerso",
    texto: "Tudo certo! As notificações estão chegando neste aparelho.",
    link: "/configuracoes?aba=notificacoes",
    tag: "teste",
  });
  return enviados > 0 ? { ok: true } : { ok: false, erro: "Nenhum aparelho recebeu. Desative e ative de novo e tente outra vez." };
}
