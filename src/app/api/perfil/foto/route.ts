import { sessaoAtual } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { apagarFoto, enviarFoto, storageConfigurado, TAMANHO_MAX_FOTO, tipoReal } from "@/lib/storage";

// Foto de perfil: POST envia (campo "foto" do formulário), DELETE remove.
// Sempre confere o login; cada pessoa só mexe na própria foto.

function erro(mensagem: string, status = 400) {
  return Response.json({ erro: mensagem }, { status });
}

export async function POST(req: Request) {
  const sessao = await sessaoAtual();
  if (!sessao) return erro("Entre na sua conta para trocar a foto.", 401);
  if (!storageConfigurado) return erro("O envio de fotos ainda não foi configurado.", 503);

  const form = await req.formData().catch(() => null);
  const arquivo = form?.get("foto");
  if (!(arquivo instanceof File)) return erro("Escolha uma imagem.");
  if (arquivo.size > TAMANHO_MAX_FOTO) return erro("A imagem pode ter no máximo 2 MB.");

  const bytes = new Uint8Array(await arquivo.arrayBuffer());
  const tipo = tipoReal(bytes);
  if (!tipo) return erro("Use uma imagem JPG, PNG ou WEBP.");

  try {
    const url = await enviarFoto(sessao.user.id, bytes, tipo);
    const antiga = sessao.user.image;
    await prisma.user.update({ where: { id: sessao.user.id }, data: { image: url } });
    await apagarFoto(sessao.user.id, antiga);
    return Response.json({ url });
  } catch (e) {
    console.error("Falha ao enviar a foto:", e);
    return erro("Não foi possível enviar a foto agora. Tente de novo.", 500);
  }
}

export async function DELETE() {
  const sessao = await sessaoAtual();
  if (!sessao) return erro("Entre na sua conta.", 401);
  try {
    await prisma.user.update({ where: { id: sessao.user.id }, data: { image: null } });
    if (storageConfigurado) await apagarFoto(sessao.user.id, sessao.user.image);
    return Response.json({ ok: true });
  } catch (e) {
    console.error("Falha ao remover a foto:", e);
    return erro("Não foi possível remover a foto agora.", 500);
  }
}
