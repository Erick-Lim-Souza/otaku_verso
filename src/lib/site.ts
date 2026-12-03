// Dados gerais do site usados pelo Google e pelas redes sociais (SEO).
// Para trocar o texto que aparece no Google, mude SITE_TITULO e SITE_DESCRICAO aqui.

/**
 * Endereço público do site. Enquanto não houver domínio, fica localhost.
 * Quando publicar, defina a variável NEXT_PUBLIC_SITE_URL (ex.: https://otakuverso.com.br)
 * no arquivo .env.local ou no painel da hospedagem. Sem barra no final.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export const SITE_NOME = "OtakuVerso";

/** Título da home no Google (ideal: até 60 caracteres). */
export const SITE_TITULO = "OtakuVerso: animes, mangás e light novels num só lugar";

/** Descrição da home no Google (ideal: até 160 caracteres). */
export const SITE_DESCRICAO =
  "Descubra, organize e acompanhe animes, mangás e light novels. Rankings, lançamentos da temporada, personagens e notícias. Feito no Brasil para o mundo.";

export const SITE_SLOGAN = "Feito no Brasil para o mundo.";

/**
 * Campos comuns do Open Graph (prévia no WhatsApp, Facebook, Discord...).
 * Uma página que define o próprio openGraph substitui o do layout inteiro,
 * por isso ela deve espalhar este objeto: openGraph: { ...OG_BASE, ... }.
 */
export const OG_BASE = { type: "website", locale: "pt_BR", siteName: SITE_NOME } as const;

/** Gera o <script> de dados estruturados (JSON-LD) com proteção contra HTML injetado. */
export function jsonLd(dados: object) {
  return { __html: JSON.stringify(dados).replace(/</g, "\\u003c") };
}

/** Corta um texto para caber numa descrição do Google. */
export function resumir(texto: string, max = 160): string {
  const t = texto.replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + "…" : t;
}
