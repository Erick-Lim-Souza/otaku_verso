import { sessaoAtual } from "@/lib/auth";
import type { AlvoTipo } from "@/lib/comentarios";
import { comentariosDe, ehAdmin } from "@/lib/comentarios-servidor";
import Comentarios from "./Comentarios";

// Comentários de uma obra ou personagem (04/12/2026). Busca no servidor e entrega para a parte do navegador.
export default async function SecaoComentarios({ alvoTipo, alvoId, titulo }: { alvoTipo: AlvoTipo; alvoId: number; titulo: string }) {
  const sessao = await sessaoAtual();
  const lista = await comentariosDe(alvoTipo, alvoId, sessao?.user.id ?? null);
  // antes (08/12/2026): sem moderador (agora quem modera vê "Apagar" em todos os comentários)
  return <Comentarios alvoTipo={alvoTipo} alvoId={alvoId} titulo={titulo} inicial={lista} logado={Boolean(sessao)} moderador={ehAdmin(sessao?.user.email)} />;
}
