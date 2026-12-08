"use server";

// Aparência do jogador (04/12/2026): escolher um avatar do site e a moldura animada.
// Roda no servidor, confere o login e só aceita valores da lista (nada vem livre do navegador).
import { revalidatePath } from "next/cache";
import { sessaoAtual } from "@/lib/auth";
import { prisma } from "@/lib/db";
// import { AVATARES, urlDoAvatar, type IdAvatar } from "@/lib/avatares"; // antes de 08/12/2026
import { avatarValido, urlDoAvatar } from "@/lib/avatares";
import { MOLDURAS, comoLiberar, progressoDasEstatisticas, situacaoMoldura } from "@/lib/molduras";
import { dadosDeConquistas } from "@/lib/conquistas-servidor";
import { apagarFoto, storageConfigurado } from "@/lib/storage";

type Resultado = { ok: true } | { ok: false; erro: string };

export async function escolherAvatar(id: string): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta para mudar o avatar." };
  // if (!AVATARES.some((a) => a.id === id)) return { ok: false, erro: "Avatar inválido." }; // antes de 08/12/2026
  if (!avatarValido(id)) return { ok: false, erro: "Avatar inválido." };

  const antiga = sessao.user.image;
  await prisma.user.update({ where: { id: sessao.user.id }, data: { image: urlDoAvatar(id) } });
  // A foto enviada antes sai do Storage (apagarFoto ignora o que não for foto da própria pessoa)
  if (storageConfigurado) await apagarFoto(sessao.user.id, antiga).catch((e) => console.error(e));

  revalidatePath("/perfil");
  revalidatePath("/configuracoes");
  return { ok: true };
}

export async function escolherMoldura(id: string): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta para mudar a moldura." };
  if (!MOLDURAS.some((m) => m.id === id)) return { ok: false, erro: "Moldura inválida." };
  // 08/12/2026: molduras travadas por nível ou meta. O servidor confere de novo (não confia no navegador).
  const { estatisticas } = await dadosDeConquistas(sessao.user.id);
  if (!situacaoMoldura(id, progressoDasEstatisticas(estatisticas)).liberada) return { ok: false, erro: comoLiberar(id) };

  await prisma.user.update({ where: { id: sessao.user.id }, data: { moldura: id } });

  revalidatePath("/perfil");
  revalidatePath("/configuracoes");
  return { ok: true };
}
