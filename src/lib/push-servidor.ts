// Notificações no aparelho (Web Push), 08/12/2026. Só roda no servidor.
// Chaves VAPID nas variáveis da Vercel: NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY e VAPID_SUBJECT.
// Sem as chaves (ou sem o SQL 008), nada é enviado e o resto do site segue normal.
import { sendNotification, setVapidDetails } from "web-push"; // v4: só exportações nomeadas
import { prisma } from "./db";

const CHAVE_PUBLICA = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
const CHAVE_PRIVADA = process.env.VAPID_PRIVATE_KEY ?? "";
const ASSUNTO = process.env.VAPID_SUBJECT || "https://otakuverso.com.br";

export const pushConfigurado = Boolean(CHAVE_PUBLICA && CHAVE_PRIVADA);

let preparado = false;
function preparar() {
  if (preparado) return;
  setVapidDetails(ASSUNTO, CHAVE_PUBLICA, CHAVE_PRIVADA);
  preparado = true;
}

export type MensagemPush = { titulo: string; texto: string; link?: string | null; tag?: string };

/** Envia para todos os aparelhos do jogador. Aparelhos que não existem mais (404/410) são apagados. */
export async function enviarPush(userId: string, msg: MensagemPush): Promise<number> {
  if (!pushConfigurado) return 0;
  try {
    preparar();
    const inscricoes = await prisma.pushInscricao.findMany({ where: { userId } });
    const corpo = JSON.stringify({ titulo: msg.titulo, texto: msg.texto, link: msg.link ?? "/", tag: msg.tag });
    const resultados = await Promise.all(
      inscricoes.map(async (i) => {
        try {
          await sendNotification(
            { endpoint: i.endpoint, keys: { p256dh: i.p256dh, auth: i.auth } },
            corpo,
            { TTL: 60 * 60 * 24 }, // aparelho desligado: o aviso espera até 1 dia
          );
          return true;
        } catch (erro) {
          const status = (erro as { statusCode?: number }).statusCode;
          if (status === 404 || status === 410) {
            await prisma.pushInscricao.deleteMany({ where: { id: i.id } }).catch(() => {});
          } else {
            console.error("Falha ao enviar push:", status ?? erro);
          }
          return false;
        }
      }),
    );
    return resultados.filter(Boolean).length;
  } catch (erro) {
    console.error("Falha no envio de push (o SQL 008 foi rodado?):", erro);
    return 0;
  }
}
