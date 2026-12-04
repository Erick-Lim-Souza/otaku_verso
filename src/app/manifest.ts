import type { MetadataRoute } from "next";
import { SITE_DESCRICAO, SITE_NOME } from "@/lib/site";

// Manifesto do app instalável (PWA), 04/12/2026. É o que faz o navegador oferecer "Instalar app".
// Os ícones são PNG em public/icones/ (desenho do favicon src/app/icon.svg).
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: SITE_NOME,
    short_name: SITE_NOME,
    description: SITE_DESCRICAO,
    lang: "pt-BR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0a0f0c",
    theme_color: "#0a0f0c",
    categories: ["entertainment", "books"],
    icons: [
      { src: "/icones/icone-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icones/icone-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icones/icone-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Minha Lista", url: "/minha-lista" },
      { name: "Buscar", url: "/busca" },
      { name: "Temporada", url: "/explorar?tipo=anime&temporada=atual" },
    ],
  };
}
