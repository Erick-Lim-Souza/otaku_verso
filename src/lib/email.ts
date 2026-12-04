// Envio de e-mails do OtakuVerso pelo Resend (04/12/2026). Só roda no servidor.
// Precisa de RESEND_API_KEY na Vercel (e no .env.local para testar em casa) e do domínio
// otakuverso.com.br confirmado no Resend. Sem a chave, o e-mail não sai e o motivo vai para o log.
// API usada: POST https://api.resend.com/emails (sem pacote extra, só fetch).

const REMETENTE = process.env.EMAIL_REMETENTE || "OtakuVerso <nao-responda@otakuverso.com.br>";

export const emailConfigurado = Boolean(process.env.RESEND_API_KEY);

export async function enviarEmail({ para, assunto, html, texto }: { para: string; assunto: string; html: string; texto: string }) {
  if (!emailConfigurado) {
    console.warn(`E-mail não enviado (falta RESEND_API_KEY): "${assunto}"`);
    return;
  }
  const resposta = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: REMETENTE, to: [para], subject: assunto, html, text: texto }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!resposta.ok) {
    console.error(`Resend recusou o e-mail "${assunto}": ${resposta.status} ${await resposta.text()}`);
  }
}

const escapar = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** E-mail com o link para criar uma senha nova. */
export function emailRedefinirSenha(nick: string, url: string) {
  const n = escapar(nick);
  const u = escapar(url);
  return {
    assunto: "Crie uma nova senha no OtakuVerso",
    texto: `Olá, ${nick}!\n\nRecebemos um pedido para trocar a senha da sua conta no OtakuVerso.\nPara criar uma senha nova, abra este link (vale por 1 hora):\n${url}\n\nSe não foi você, ignore este e-mail: a sua senha continua a mesma.`,
    html: `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#0a0f0c;font-family:Arial,sans-serif;color:#e8f2ec">
<div style="max-width:480px;margin:0 auto;padding:32px 24px">
  <p style="font-size:26px;font-weight:bold;letter-spacing:2px;margin:0 0 24px"><span style="color:#00ff88">OTAKU</span>VERSO</p>
  <p style="font-size:16px;margin:0 0 12px">Olá, ${n}!</p>
  <p style="font-size:15px;line-height:1.5;color:#cfddd5;margin:0 0 24px">Recebemos um pedido para trocar a senha da sua conta. Toque no botão para criar uma senha nova. O link vale por 1 hora.</p>
  <p style="margin:0 0 28px"><a href="${u}" style="display:inline-block;background:#00ff88;color:#04140c;font-weight:bold;font-size:15px;text-decoration:none;padding:14px 26px;border-radius:12px">Criar nova senha</a></p>
  <p style="font-size:13px;line-height:1.5;color:#8ea698;margin:0">Se não foi você, ignore este e-mail: a sua senha continua a mesma.</p>
</div></body></html>`,
  };
}
