"use server";

// Ações da Minha Lista (rodam no servidor). Sempre conferem o login: cada pessoa só mexe na própria lista.
import { revalidatePath } from "next/cache";
import { sessaoAtual } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { obraEhAdulta } from "@/lib/apis/anilist-detalhe";
import { STATUS_LISTA, type ItemDaLista, type ObraParaLista, type StatusLista } from "@/lib/lista";

type Resultado = { ok: true } | { ok: false; erro: string };

const CAPA_VALIDA = /^https:\/\/s4\.anilist\.co\//;

export async function salvarNaLista(obra: ObraParaLista, dados: ItemDaLista): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta para usar a lista." };

  // Validação (nunca confiar no que vem do navegador)
  if (!Number.isInteger(obra.mediaId) || obra.mediaId <= 0) return { ok: false, erro: "Obra inválida." };
  if (!["ANIME", "MANGA", "NOVEL"].includes(obra.tipo)) return { ok: false, erro: "Tipo inválido." };
  if (!STATUS_LISTA.includes(dados.status as StatusLista)) return { ok: false, erro: "Status inválido." };
  const nota = dados.nota == null ? null : Math.round(Number(dados.nota));
  if (nota !== null && (nota < 1 || nota > 10)) return { ok: false, erro: "A nota vai de 1 a 10." };
  const total = obra.total && obra.total > 0 ? Math.floor(obra.total) : null;
  let progresso = Math.max(0, Math.floor(Number(dados.progresso) || 0));
  if (total) progresso = Math.min(progresso, total);
  // Completo = progresso cheio, quando o total é conhecido
  if (dados.status === "COMPLETO" && total) progresso = total;

  const campos = {
    tipo: obra.tipo,
    titulo: String(obra.titulo).slice(0, 300),
    capa: CAPA_VALIDA.test(obra.capa) ? obra.capa : "",
    formato: obra.formato ? String(obra.formato).slice(0, 30) : null,
    total,
    status: dados.status,
    nota,
    progresso,
  };

  // 08/12/2026: marca obra +18 conferindo na AniList (nunca pelo que vem do navegador).
  // Se a AniList não responder, cria como "não +18" e, ao atualizar, mantém o que já estava salvo.
  const adulto = await obraEhAdulta(obra.mediaId);

  try {
    await prisma.itemLista.upsert({
      where: { userId_mediaId: { userId: sessao.user.id, mediaId: obra.mediaId } },
      create: { userId: sessao.user.id, mediaId: obra.mediaId, ...campos, adulto: adulto ?? false },
      update: adulto === null ? campos : { ...campos, adulto },
    });
  } catch (erro) {
    console.error("Falha ao salvar na lista:", erro);
    return { ok: false, erro: "Não foi possível salvar agora. Tente de novo." };
  }
  revalidatePath("/minha-lista");
  revalidatePath("/perfil");
  return { ok: true };
}

export async function removerDaLista(mediaId: number): Promise<Resultado> {
  const sessao = await sessaoAtual();
  if (!sessao) return { ok: false, erro: "Entre na sua conta para usar a lista." };
  try {
    await prisma.itemLista.deleteMany({ where: { userId: sessao.user.id, mediaId } });
  } catch (erro) {
    console.error("Falha ao remover da lista:", erro);
    return { ok: false, erro: "Não foi possível remover agora. Tente de novo." };
  }
  revalidatePath("/minha-lista");
  revalidatePath("/perfil");
  return { ok: true };
}
