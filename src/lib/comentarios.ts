// Regras dos comentários (04/12/2026). Usadas no servidor (para valer) e no navegador (para avisar antes).
import { PALAVRAS_BLOQUEADAS } from "./palavras-bloqueadas";

export const LIMITE_COMENTARIO = 500;
export const INTERVALO_SEGUNDOS = 30;
export const MAXIMO_POR_DIA = 30;
/** Com este número de denúncias o comentário some e vai para a moderação */
export const DENUNCIAS_PARA_OCULTAR = 3;

export type AlvoTipo = "ANIME" | "MANGA" | "NOVEL" | "PERSONAGEM";
export const ALVOS: AlvoTipo[] = ["ANIME", "MANGA", "NOVEL", "PERSONAGEM"];

/** Página onde o comentário foi feito. */
export function rotaDoAlvo(tipo: string, id: number) {
  const pasta = { ANIME: "anime", MANGA: "manga", NOVEL: "novel", PERSONAGEM: "personagens" }[tipo] ?? "anime";
  return `/${pasta}/${id}`;
}

function normalizar(texto: string) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/4|@/g, "a")
    .replace(/3/g, "e")
    .replace(/0/g, "o")
    .replace(/1|!/g, "i")
    .replace(/5|\$/g, "s")
    .replace(/(.)\1{2,}/g, "$1$1"); // "idiotaaaa" → "idiotaa"
}

// Cada palavra vira um padrão que aceita letras repetidas ("p+u+t+a+") e espaços variados
function padrao(palavra: string) {
  return palavra
    .split(" ")
    .map((parte) => parte.split("").map((letra) => `${letra}+`).join(""))
    .join("\\s+");
}
const REGEX_PALAVRAS = new RegExp(`(^|[^a-z])(${PALAVRAS_BLOQUEADAS.map(padrao).join("|")})(?=$|[^a-z])`);

// Endereços: http(s)://, www., ou algo.com / algo.com.br / algo.net etc.
const REGEX_LINK = /(https?:\/\/|www\.)|\b[a-z0-9-]{2,}\s?(\.|\(dot\)|\[\.\])\s?(com|net|org|io|gg|me|xyz|br|tv|ly|site|online|app|link|to|cc)\b/i;

/** Confere o texto do comentário. Devolve a mensagem de erro, ou null se está tudo certo. */
export function validarComentario(texto: string): string | null {
  const t = texto.trim();
  if (t.length < 2) return "Escreva pelo menos 2 caracteres.";
  if (t.length > LIMITE_COMENTARIO) return `O comentário pode ter no máximo ${LIMITE_COMENTARIO} caracteres.`;
  if (REGEX_LINK.test(t)) return "Links não são permitidos nos comentários.";
  if (REGEX_PALAVRAS.test(normalizar(t))) return "Seu comentário tem palavras que não são permitidas. Veja as Regras da comunidade.";
  return null;
}
