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
};

export default nextConfig;
