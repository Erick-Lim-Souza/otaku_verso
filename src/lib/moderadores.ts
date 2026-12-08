// Selo "Moderador" (08/12/2026). Diz quais jogadores são moderadores (e-mail em ADMIN_EMAILS).
// Só roda no servidor: o e-mail é lido aqui e nunca sai daqui; para a tela vai só o sim ou não.
import { ehAdmin } from "./comentarios-servidor";
import { bancoConfigurado, prisma } from "./db";

/** Códigos dos jogadores (entre os pedidos) que são moderadores. */
export async function moderadoresEntre(ids: string[]): Promise<Set<string>> {
  const unicos = [...new Set(ids)];
  if (!bancoConfigurado || !unicos.length || !(process.env.ADMIN_EMAILS ?? "").trim()) return new Set();
  try {
    const linhas = await prisma.user.findMany({ where: { id: { in: unicos } }, select: { id: true, email: true } });
    return new Set(linhas.filter((l) => ehAdmin(l.email)).map((l) => l.id));
  } catch (erro) {
    console.error("Falha ao conferir moderadores:", erro);
    return new Set();
  }
}

/** true se este jogador é moderador. */
export async function ehModerador(id: string): Promise<boolean> {
  return (await moderadoresEntre([id])).has(id);
}
