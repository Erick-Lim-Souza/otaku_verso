"use server";

// Notificações (08/12/2026): sino do cabeçalho e aba Notificações das Configurações.
// Cada pessoa só lê e muda as próprias notificações.
import { sessaoAtual } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type { NotificacaoTela, PreferenciasNotificacao } from "@/lib/notificacoes";
import { notificacoesDe } from "@/lib/notificacoes-servidor";

type Resultado = { ok: true } | { ok: false; erro: string };

const SEM_TABELA = "As notificações ainda estão sendo preparadas. Tente de novo mais tarde.";

/** Lista do sino. null sem login ou se as tabelas ainda não existirem. */
export async function minhasNotificacoes(): Promise<{ lista: NotificacaoTela[]; naoLidas: number } | null> {
  const sessao = await sessaoAtual();
  if (!sessao) return null;
  try {
    return await notificacoesDe(sessao.user.id);
  } catch (erro) {
    console.error("Falha ao ler as notificações (o SQL 007 foi rodado?):", erro);
    return null;
  }
}

/** Ao abrir o sino, tudo passa a contar como lido. */
export async function marcarNotificacoesLidas(): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta." };
  try {
    await prisma.notificacao.updateMany({ where: { userId: sessao.user.id, lida: false }, data: { lida: true } });
    return { ok: true };
  } catch (erro) {
    console.error("Falha ao marcar as notificações como lidas:", erro);
    return { ok: false, erro: SEM_TABELA };
  }
}

/** Apaga todos os avisos do sino. */
export async function limparNotificacoes(): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta." };
  try {
    await prisma.notificacao.deleteMany({ where: { userId: sessao.user.id } });
    return { ok: true };
  } catch (erro) {
    console.error("Falha ao limpar as notificações:", erro);
    return { ok: false, erro: SEM_TABELA };
  }
}

/** Salva o que o jogador quer receber (aba Notificações). */
export async function salvarPreferenciasNotificacao(p: PreferenciasNotificacao): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta." };
  // Nunca confiar no navegador: só os quatro campos, sempre true/false
  const dados = {
    amizadePedido: p?.amizadePedido === true,
    amizadeAceita: p?.amizadeAceita === true,
    conquista: p?.conquista === true,
    moderacao: p?.moderacao === true,
  };
  try {
    await prisma.notificacaoPreferencia.upsert({
      where: { userId: sessao.user.id },
      create: { userId: sessao.user.id, ...dados },
      update: dados,
    });
    return { ok: true };
  } catch (erro) {
    console.error("Falha ao salvar as preferências de notificação (o SQL 007 foi rodado?):", erro);
    return { ok: false, erro: SEM_TABELA };
  }
}
