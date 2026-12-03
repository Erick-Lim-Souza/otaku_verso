import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Regras para os robôs de busca (/robots.txt): tudo liberado, menos a página de resultados
// de busca, que não tem conteúdo próprio. Aponta para o mapa do site.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/busca" },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
