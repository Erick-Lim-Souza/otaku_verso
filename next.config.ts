import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Só em desenvolvimento: permite abrir o site pelo IP da máquina na rede (ex.: no celular).
  // Sem isso, a atualização automática (HMR) falhava com "WebSocket connection ... failed".
  allowedDevOrigins: ["192.168.1.101", "192.168.*.*"],
  images: {
    // Capas e banners vêm do CDN da AniList
    // remotePatterns: [{ protocol: "https", hostname: "s4.anilist.co" }], // Etapa 1
    // Etapa 1b: imagens das notícias vêm do CDN do MyAnimeList (via Jikan)
    remotePatterns: [
      { protocol: "https", hostname: "s4.anilist.co" },
      { protocol: "https", hostname: "cdn.myanimelist.net" },
      // Fotos de perfil (Supabase Storage, bucket público "avatares")
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/avatares/**" },
    ],
  },
  // App instalável (PWA, 04/12/2026): o service worker nunca pode ficar em cache,
  // senão uma versão nova do site demora a chegar em quem instalou.
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
};

export default nextConfig;
