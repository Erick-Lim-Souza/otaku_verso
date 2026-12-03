import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Capas e banners vêm do CDN da AniList
    // remotePatterns: [{ protocol: "https", hostname: "s4.anilist.co" }], // Etapa 1
    // Etapa 1b: imagens das notícias vêm do CDN do MyAnimeList (via Jikan)
    remotePatterns: [
      { protocol: "https", hostname: "s4.anilist.co" },
      { protocol: "https", hostname: "cdn.myanimelist.net" },
    ],
  },
};

export default nextConfig;
