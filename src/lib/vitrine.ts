// Vitrine do perfil (08/12/2026): regras que valem no servidor e na tela.
import type { ConquistaAvaliada } from "./conquistas";

export const MAX_VITRINE = 5;

export type ObraDaVitrine = {
  posicao: number;
  mediaId: number;
  tipo: string; // ANIME, MANGA ou NOVEL
  titulo: string;
  capa: string;
  formato: string | null;
  adulto: boolean;
};

export const ROTULO_TIPO: Record<string, string> = { ANIME: "ANIME", MANGA: "MANGÁ", NOVEL: "NOVEL" };

/**
 * Conquistas em destaque: as fixadas pelo jogador (na ordem dele, só as liberadas).
 * Sem nenhuma fixada, as 5 liberadas que valem mais XP (como a vitrine era antes).
 */
export function conquistasEmDestaque(conquistas: ConquistaAvaliada[], fixadas: string[]): ConquistaAvaliada[] {
  const liberadas = conquistas.filter((c) => c.liberada);
  const escolhidas = fixadas.map((id) => liberadas.find((c) => c.id === id)).filter((c): c is ConquistaAvaliada => Boolean(c));
  if (escolhidas.length > 0) return escolhidas.slice(0, MAX_VITRINE);
  return [...liberadas].sort((a, b) => b.xp - a.xp).slice(0, MAX_VITRINE);
}
