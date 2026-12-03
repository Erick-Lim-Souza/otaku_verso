// Sites parceiros do OtakuVerso.

/**
 * Biblioteca Isekai — leitura de mangás.
 * ATENÇÃO: domínio provisório. Quando mudar, trocar só esta constante.
 */
export const BIBLIOTECA_ISEKAI_URL = "https://biblioteca-isekai.vercel.app";

/**
 * Simplifica o título romanizado para casar com a busca do parceiro.
 * A AniList escreve "Koukou Jidai ni Gouman Datta"; o parceiro escreve "Koko Jidai ni Gomandatta".
 * Tiramos vogais longas e acentos e ficamos com as 3 primeiras palavras.
 */
export function simplificarTitulo(titulo: string): string {
  return titulo
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // acentos e mácrons (ō → o)
    .replace(/ou/gi, "o")
    .replace(/uu/gi, "u")
    .replace(/oo/gi, "o")
    .replace(/[^\p{L}\p{N}\s]/gu, " ") // pontuação vira espaço
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .join(" ");
}

/** Link da busca da Biblioteca Isekai para um título. idioma=todos mostra também obras sem capítulo em PT-BR. */
export function linkBibliotecaIsekai(titulo: string): string {
  return `${BIBLIOTECA_ISEKAI_URL}/explorar?q=${encodeURIComponent(simplificarTitulo(titulo))}&idioma=todos`;
}
