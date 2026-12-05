import { sessaoAtual } from "@/lib/auth";
import { bancoConfigurado, prisma } from "@/lib/db";

// Selo "está na sua lista" (05/12/2026): devolve só a lista da própria pessoa logada,
// no formato { obras: { [mediaId]: [status, tipo] } }. Sem login, a lista vem vazia.
export const dynamic = "force-dynamic";

export async function GET() {
  const sessao = await sessaoAtual();
  const semCache = { headers: { "Cache-Control": "private, no-store" } };
  if (!sessao || !bancoConfigurado) return Response.json({ obras: {} }, semCache);
  try {
    const itens = await prisma.itemLista.findMany({
      where: { userId: sessao.user.id },
      select: { mediaId: true, status: true, tipo: true },
    });
    const obras: Record<number, [string, string]> = {};
    for (const i of itens) obras[i.mediaId] = [i.status, i.tipo];
    return Response.json({ obras }, semCache);
  } catch (e) {
    console.error("Falha ao ler a lista para os selos:", e);
    return Response.json({ obras: {} }, semCache);
  }
}
