import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Nunito_Sans } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AvisoCookies from "@/components/layout/AvisoCookies";
import BoasVindas from "@/components/layout/BoasVindas";
import BarraInferior from "@/components/layout/BarraInferior";
import RegistrarPWA from "@/components/pwa/RegistrarPWA";
import ConviteInstalar from "@/components/pwa/ConviteInstalar";
import JanelasDaConta from "@/components/conta/JanelasDaConta";
import AvisoConquistas from "@/components/conquistas/AvisoConquistas";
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
  // App instalado no iPhone (04/12/2026): abre sem a barra do Safari e com o nome curto.
  // O manifesto (nome, ícones, cores) fica em src/app/manifest.ts.
  appleWebApp: { capable: true, title: SITE_NOME, statusBarStyle: "black" },
};

// Celular (04/12/2026): cor da barra do navegador igual ao fundo do site e
// viewport-fit=cover para usar a tela toda no iPhone (o CSS respeita o entalhe).
export const viewport: Viewport = {
  themeColor: "#0a0f0c",
  colorScheme: "dark",
  viewportFit: "cover",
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
        <BarraInferior />
        <RegistrarPWA />
        {/* Janelas animadas (04/12/2026): convite para instalar, bem-vindo de volta e volte logo */}
        <ConviteInstalar />
        <JanelasDaConta />
        {/* Conquista desbloqueada! (04/12/2026) */}
        <AvisoConquistas />
      </body>
    </html>
  );
}
