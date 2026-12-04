// Minha Lista: constantes e regras usadas no navegador e no servidor.

export type TipoLista = "ANIME" | "MANGA" | "NOVEL";
export type StatusLista = "ATUAL" | "COMPLETO" | "PLANEJADO" | "PAUSADO" | "ABANDONADO";

export const STATUS_LISTA: StatusLista[] = ["ATUAL", "COMPLETO", "PLANEJADO", "PAUSADO", "ABANDONADO"];

/** Nome do status conforme o tipo (anime se assiste; mangá e novel se lê). */
export function nomeStatus(status: string, tipo: string): string {
  const anime = tipo === "ANIME";
  const nomes: Record<string, string> = {
    ATUAL: anime ? "Assistindo" : "Lendo",
    COMPLETO: "Completo",
    PLANEJADO: anime ? "Pretendo assistir" : "Pretendo ler",
    PAUSADO: "Pausado",
    ABANDONADO: "Abandonado",
  };
  return nomes[status] ?? status;
}

export const COR_STATUS: Record<string, string> = {
  ATUAL: "bg-neon text-neon-escuro",
  COMPLETO: "bg-[#7CC4FF] text-[#061A2B]",
  PLANEJADO: "bg-[#B9A2FF] text-[#1C1040]",
  PAUSADO: "bg-estrela text-[#2A2000]",
  ABANDONADO: "bg-[#FF7A7A] text-[#2A0606]",
};

/** Dados da obra que o botão "Adicionar à lista" envia ao salvar. */
export type ObraParaLista = {
  mediaId: number;
  tipo: TipoLista;
  titulo: string;
  capa: string;
  formato: string | null;
  total: number | null;
};

export type ItemDaLista = {
  status: StatusLista;
  nota: number | null;
  progresso: number;
};

/** XP do jogador a partir da lista: +10 por obra, +40 por completa, +5 por obra com nota. */
export const XP = { porObra: 10, porCompleta: 40, porNota: 5 };

export function calcularXp(r: { total: number; completos: number; comNota: number }): number {
  return r.total * XP.porObra + r.completos * XP.porCompleta + r.comNota * XP.porNota;
}

export function tipoDaObra(type: string, format: string | null): TipoLista {
  if (type === "ANIME") return "ANIME";
  return format === "NOVEL" ? "NOVEL" : "MANGA";
}
