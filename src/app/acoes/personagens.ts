"use server";

// Personagens: favoritar (❤) e dar estrelas (1 a 5), 04/12/2026.
// Nome e imagem vêm da AniList pelo servidor (não confia no que o navegador manda).
import { revalidatePath } from "next/cache";
import { buscarPersonagem } from "@/lib/apis/anilist-personagens";
import { sessaoAtual } from "@/lib/auth";
import { prisma } from "@/lib/db";

type Resultado = { ok: true } | { ok: false; erro: string };

const SEM_TABELA = "Os favoritos ainda estão sendo preparados. Tente de novo mais tarde.";

async function salvar(personagemId: number, mudanca: { favorito?: boolean; nota?: number | null }): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta para favoritar personagens." };
  if (!Number.isInteger(personagemId) || personagemId <= 0) return { ok: false, erro: "Personagem inválido." };
  if (mudanca.nota !== undefined && mudanca.nota !== null && !(Number.isInteger(mudanca.nota) && mudanca.nota >= 1 && mudanca.nota <= 5)) {
    return { ok: false, erro: "A nota vai de 1 a 5 estrelas." };
  }
  const userId = sessao.user.id;

  let p;
  try {
    p = await buscarPersonagem(personagemId);
  } catch {
    return { ok: false, erro: "Não foi possível falar com a AniList agora. Tente de novo." };
  }
  if (!p) return { ok: false, erro: "Personagem não encontrado." };

  try {
    const atual = await prisma.personagemFavorito.findUnique({ where: { userId_personagemId: { userId, personagemId } } });
    const favorito = mudanca.favorito ?? atual?.favorito ?? false;
    const nota = mudanca.nota !== undefined ? mudanca.nota : (atual?.nota ?? null);
    if (!favorito && nota === null) {
      // Sem coração e sem estrelas: não precisa guardar nada
      await prisma.personagemFavorito.deleteMany({ where: { userId, personagemId } });
    } else {
      const dados = { nome: p.name.userPreferred.slice(0, 200), imagem: p.image.large ?? "", favorito, nota };
      await prisma.personagemFavorito.upsert({
        where: { userId_personagemId: { userId, personagemId } },
        create: { userId, personagemId, ...dados },
        update: dados,
      });
    }
  } catch (erro) {
    console.error("Falha ao salvar o personagem favorito (o SQL 006 foi rodado?):", erro);
    return { ok: false, erro: SEM_TABELA };
  }
  revalidatePath(`/personagens/${personagemId}`);
  revalidatePath("/perfil");
  revalidatePath(`/jogador/${userId}`);
  return { ok: true };
}

export async function favoritarPersonagem(personagemId: number, favorito: boolean): Promise<Resultado> {
  return salvar(personagemId, { favorito: Boolean(favorito) });
}

/** nota null tira as estrelas. */
export async function avaliarPersonagem(personagemId: number, nota: number | null): Promise<Resultado> {
  return salvar(personagemId, { nota });
}
