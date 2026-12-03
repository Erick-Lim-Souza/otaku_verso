import { ImageResponse } from "next/og";
import { SITE_NOME, SITE_SLOGAN } from "@/lib/site";

// Imagem que aparece quando alguém compartilha o site (WhatsApp, Discord, Facebook, X...).
// Vale para todas as páginas que não definem imagem própria (obras e personagens usam a capa).
export const alt = `${SITE_NOME}: animes, mangás e light novels num só lugar`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 50% 35%, #0f2a1d 0%, #0a0f0c 70%)",
          color: "#e8f5ee",
          fontFamily: "sans-serif",
        }}
      >
        {/* Planeta em órbita (mesmo desenho do favicon) */}
        <svg width="220" height="220" viewBox="0 0 64 64">
          <g transform="translate(32 32) rotate(-20)">
            <path d="M-26 0 A26 8 0 0 1 26 0" fill="none" stroke="#00ff88" strokeWidth="3.5" opacity="0.55" />
            <circle r="15" fill="#00ff88" />
            <path d="M-26 0 A26 8 0 0 0 26 0" fill="none" stroke="#0a0f0c" strokeWidth="8" />
            <path d="M-26 0 A26 8 0 0 0 26 0" fill="none" stroke="#00ff88" strokeWidth="3.5" />
          </g>
        </svg>
        <div style={{ display: "flex", fontSize: 110, fontWeight: 800, letterSpacing: 6, marginTop: 10 }}>
          <span style={{ color: "#00ff88", marginRight: -6 }}>OTAKU</span>
          <span>VERSO</span>
        </div>
        <div style={{ fontSize: 38, color: "#b8cfc2", marginTop: 8 }}>Animes, mangás e light novels num só lugar</div>
        <div style={{ fontSize: 30, color: "#00ff88", marginTop: 18 }}>{SITE_SLOGAN}</div>
      </div>
    ),
    size,
  );
}
