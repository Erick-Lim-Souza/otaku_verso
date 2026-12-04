import type { Metadata } from "next";
import { Bebas_Neue, Nunito_Sans } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AvisoCookies from "@/components/layout/AvisoCookies";
import BoasVindas from "@/components/layout/BoasVindas";
import { OG_BASE, SITE_DESCRICAO, SITE_NOME, SITE_TITULO, SITE_URL } from "@/lib/site";
// SITE_TITULO também é usado na home (src/app/page.tsx).
import "./globals.css";

const bebas = Bebas_Neue({ weight: "400", subsets: ["latin"], variable: "--font-bebas" });
const nunito = Nunito_Sans({ subsets: ["latin"], variable: "--font-nunito" });

// Versão da Etapa 1:
// export const metadata: Metadata = {
//   title: "OtakuVerso",
//   description: "Organize e descubra animes, mangás e light novels.",
// };

// Preparação para o Google (03/12/2026). Os textos ficam em src/lib/site.ts.
// As páginas internas definem só o próprio nome; o " · OtakuVerso" entra pelo template.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITULO, template: `%s · ${SITE_NOME}` },
  description: SITE_DESCRICAO,
  applicationName: SITE_NOME,
  keywords: ["anime", "mangá", "light novel", "otaku", "animes", "mangás", "temporada", "ranking", "personagens"],
  // Sem title/description/url aqui de propósito: as páginas herdam este objeto e o Next
  // completa o título e a descrição de cada uma. O endereço canônico fica em cada página.
  openGraph: { ...OG_BASE },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${bebas.variable} ${nunito.variable}`}>
      <body className="min-h-screen antialiased">
        <Header />
        {children}
        <Footer />
        <BoasVindas />
        <AvisoCookies />
      </body>
    </html>
  );
}
