// Notificações no servidor (08/12/2026). Tabelas do SQL 007.
// Criar um aviso nunca derruba a ação que o gerou: se der erro (ex.: SQL 007 ainda não rodado),
// só registra no log e segue.
import { after } from "next/server";
import { prisma } from "./db";
import { enviarPush, pushConfigurado, type MensagemPush } from "./push-servidor";
import {
  CAMPO_DO_TIPO,
  PREFERENCIAS_PADRAO,
  type NotificacaoTela,
  type PreferenciasNotificacao,
  type TipoNotificacao,
} from "./notificacoes";

const MAXIMO_NA_LISTA = 30;

// Título da notificação no aparelho (08/12/2026)
const TITULO_PUSH: Record<TipoNotificacao, string> = {
  AMIZADE_PEDIDO: "Novo pedido de amizade",
  AMIZADE_ACEITA: "Amizade aceita",
  CONQUISTA: "Conquista liberada",
  MODERACAO: "Moderação",
};

/** 08/12/2026: manda o mesmo aviso para os aparelhos do jogador, depois da resposta (não atrasa a ação). */
function enviarParaAparelhos(userId: string, msgs: MensagemPush[]) {
  if (!pushConfigurado || msgs.length === 0) return;
  const tarefa = async () => {
    for (const m of msgs) await enviarPush(userId, m);
  };
  try {
    after(tarefa);
  } catch {
    // Fora de uma requisição (não deveria acontecer): envia na hora
    tarefa().catch(() => {});
  }
}

/** Preferências do jogador (sem linha no banco = tudo ligado). */
export async function preferenciasDe(userId: string): Promise<PreferenciasNotificacao> {
  try {
    const p = await prisma.notificacaoPreferencia.findUnique({ where: { userId } });
    if (!p) return { ...PREFERENCIAS_PADRAO };
    return { amizadePedido: p.amizadePedido, amizadeAceita: p.amizadeAceita, conquista: p.conquista, moderacao: p.moderacao };
  } catch (erro) {
    console.error("Falha ao ler as preferências de notificação (o SQL 007 foi rodado?):", erro);
    return { ...PREFERENCIAS_PADRAO };
  }
}

/** Cria um aviso no sino, se o jogador deixou esse tipo ligado. */
export async function notificar(
  userId: string,
  tipo: TipoNotificacao,
  texto: string,
  { link = null, chave = null }: { link?: string | null; chave?: string | null } = {},
): Promise<void> {
  try {
    const prefs = await preferenciasDe(userId);
    if (!prefs[CAMPO_DO_TIPO[tipo]]) return;
    // antes: await prisma.notificacao.create({ data: { userId, tipo, texto: texto.slice(0, 300), link, chave } });
    const n = await prisma.notificacao.create({ data: { userId, tipo, texto: texto.slice(0, 300), link, chave } });
    enviarParaAparelhos(userId, [{ titulo: TITULO_PUSH[tipo], texto: n.texto, link, tag: n.id }]);
  } catch (erro) {
    // P2002: esse aviso (mesma chave) já existe
    if ((erro as { code?: string }).code === "P2002") return;
    console.error("Falha ao criar a notificação (o SQL 007 foi rodado?):", erro);
  }
}

/** Vários avisos de uma vez, sem repetir os que já existem (mesma chave). */
export async function notificarVarios(
  userId: string,
  tipo: TipoNotificacao,
  avisos: { texto: string; link?: string | null; chave: string }[],
): Promise<void> {
  if (avisos.length === 0) return;
  try {
    const prefs = await preferenciasDe(userId);
    if (!prefs[CAMPO_DO_TIPO[tipo]]) return;
    // antes: prisma.notificacao.createMany(...) — agora devolve só as criadas, para o push não repetir
    const criadas = await prisma.notificacao.createManyAndReturn({
      data: avisos.map((a) => ({ userId, tipo, texto: a.texto.slice(0, 300), link: a.link ?? null, chave: a.chave })),
      skipDuplicates: true,
      select: { id: true, texto: true, link: true },
    });
    // Mais de 3 de uma vez: um aviso só no aparelho, para não encher a tela
    const paraAparelho: MensagemPush[] =
      criadas.length > 3
        ? [{ titulo: TITULO_PUSH[tipo], texto: `Você tem ${criadas.length} novidades no OtakuVerso.`, link: criadas[0].link, tag: `${tipo}-varias` }]
        : criadas.map((n) => ({ titulo: TITULO_PUSH[tipo], texto: n.texto, link: n.link, tag: n.id }));
    enviarParaAparelhos(userId, paraAparelho);
  } catch (erro) {
    console.error("Falha ao criar as notificações (o SQL 007 foi rodado?):", erro);
  }
}

/** Últimos avisos do jogador e quantos ainda não foram lidos. */
export async function notificacoesDe(userId: string): Promise<{ lista: NotificacaoTela[]; naoLidas: number }> {
  const [lista, naoLidas] = await Promise.all([
    prisma.notificacao.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: MAXIMO_NA_LISTA,
      select: { id: true, tipo: true, texto: true, link: true, lida: true, createdAt: true },
    }),
    prisma.notificacao.count({ where: { userId, lida: false } }),
  ]);
  return { lista: lista.map((n) => ({ ...n, createdAt: n.createdAt.toISOString() })), naoLidas };
}
