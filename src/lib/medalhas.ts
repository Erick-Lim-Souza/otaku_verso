// Medalhas das conquistas (08/12/2026). Fica separado de conquistas.ts para o navegador não
// precisar baixar a lista inteira de conquistas só para desenhar uma medalha.

/** Medalhas (08/12/2026): ícones recortados das imagens do Erick, em public/conquistas/. */
export const ICONES_CONQUISTA = [
  "colecionador", "maratona", "critico-sincero", "explorador", "primeira-leitura", "noite-em-claro",
  "chama-eterna", "devorador", "lenda-viva", "veterano", "popular", "avaliador-estrela",
  "primeiro-comentario", "primeiro-amigo", "perfil-completo", "selo-ouro", "perfeccionista",
  "embaixador", "obra-prima", "curador", "desbravador",
  // Fase 2 (08/12/2026): conquistas novas
  "leitor-avido", "biblioteca-cheia", "membro-fiel", "benfeitor", "desafio-diario", "campeao-evento", "top-10",
  "nivel-50", "nivel-100", "primeira-analise", "voz-comunidade", "conversador", "revisao-impecavel", "viral",
  "primeiro-envio", "guardiao", "cacador-joias", "mentor", "patrono",
  // 200 conquistas (08/12/2026)
  "primeiro-passo", "favorito", "debatedor", "editor-mestre", "arquiteto", "influenciador",
  "apoiador", "mecenas", "coracao-ouro", "pioneiro", "uniao-otaku",
] as const;
export type IconeConquista = (typeof ICONES_CONQUISTA)[number];
export type NivelMedalha = 1 | 2 | 3 | 4;
export const NOMES_NIVEL: Record<NivelMedalha, string> = { 1: "Bronze", 2: "Prata", 3: "Ouro", 4: "Diamante" };
