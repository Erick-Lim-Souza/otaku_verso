import { Suspense } from "react";
import Link from "next/link";
import SeletorFormato, { BotoesFormato } from "./SeletorFormato";
import Logo from "./Logo";
import MenuUsuario from "./MenuUsuario";
import EfeitoRolagem from "./EfeitoRolagem";
import MenuCelular from "./MenuCelular";
import { MENU_PRINCIPAL } from "./navegacao";

// Etapa 1 (links ainda sem destino):
// const formatos = ["Animes", "Mangás", "Light Novels"];
// const menu = [
//   { href: "/", label: "Populares" },
//   { href: "/", label: "Temporada" },
//   { href: "/", label: "Em breve" },
//   { href: "/", label: "Notícias" },
//   { href: "/", label: "Personagens" },
// ];

// Etapa 1b: links reais (Ranking, Em breve, Notícias e Personagens chegam nas próximas telas)
// 04/12/2026: a lista mudou para ./navegacao.ts (o menu do celular usa a mesma)
const menu = MENU_PRINCIPAL;
/* const menu = [
  { href: "/explorar?ordem=populares", label: "Populares" },
  { href: "/explorar?tipo=anime&temporada=atual", label: "Temporada" },
  { href: "/ranking", label: "Ranking" },
  { href: "/galaxias", label: "Galáxias" }, // reaproveitado do OtakuVerso antigo
  { href: "/em-breve", label: "Em breve" },
  { href: "/noticias", label: "Notícias" },
  { href: "/personagens", label: "Personagens" },
]; */

// Cabeçalho em duas linhas (03/12/2026): antes tudo ficava numa linha só com flex-wrap,
// e o "Entrar" caía sozinho para baixo. Agora: linha 1 = logo, formatos, busca e Entrar;
// linha 2 = menu (rolagem lateral no celular).
// Versão anterior: <nav className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-7 gap-y-4 px-5 py-3 md:px-10">
//   Logo, SeletorFormato, <div> do menu, <form> de busca e "Entrar", todos na mesma linha.
// Celular (04/12/2026): só a linha 1 com logo, conta e o botão ☰ (MenuCelular). Formatos, busca e
// a linha do menu ficam escondidos e vão para a gaveta; a barra de baixo (BarraInferior) faz o resto.
export default function Header() {
  return (
    // antes: className="sticky top-0 z-20 border-b ..." (cabecalho: espaço da barra de status no app instalado)
    <header className="cabecalho sticky top-0 z-20 border-b border-borda bg-fundo/90 backdrop-blur">
      {/* antes: className="mx-auto flex ... px-5 pt-3 md:px-10" (cabecalho-linha1 deixa compacto ao rolar) */}
      {/* antes: "... gap-x-6 gap-y-3 px-5 pt-3 md:px-10" (pb-3 no celular, que não tem a linha 2) */}
      <div className="cabecalho-linha1 mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-3 gap-y-3 px-4 py-2.5 md:gap-x-6 md:px-10 md:pb-0 md:pt-3">
        {/* Etapa 1 (logo em texto):
        <Link href="/" className="font-display text-3xl tracking-[0.06em] text-neon">
          OTAKU<span className="text-texto">VERSO</span>
        </Link> */}
        <Logo />

        {/* Etapa 1: botões fixos (<span>) com "Animes" sempre destacado.
            Etapa 1b: viraram links para o catálogo e destacam o formato aberto. */}
        {/* antes sem a <div>: aparecia também no celular */}
        <div className="hidden md:block">
          <Suspense fallback={<BotoesFormato atual={null} />}>
            <SeletorFormato />
          </Suspense>
        </div>

        {/* Etapa 1: <form ... role="search"> sem destino. Etapa 1b: envia para /busca?q= */}
        {/* antes: sm:flex-[0_1_380px] — em telas médias (~800px) a busca não encolhia e o "Entrar" caía de linha */}
        {/* antes: className="order-last w-full sm:order-none sm:ml-auto sm:w-auto sm:min-w-0 sm:max-w-[380px] sm:flex-1" (no celular a busca está na gaveta e na barra de baixo) */}
        <form action="/busca" method="get" className="hidden md:ml-auto md:block md:min-w-0 md:max-w-[380px] md:flex-1" role="search">
          <label htmlFor="busca" className="sr-only">
            Buscar obras
          </label>
          <div className="flex h-10 items-center gap-2 rounded-[10px] border border-borda bg-painel px-3">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7F968A" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              id="busca"
              name="q"
              type="search"
              required
              maxLength={100}
              placeholder="Buscar anime, mangá, novel…"
              className="min-w-0 flex-1 bg-transparent text-sm text-texto outline-none placeholder:text-apagado"
            />
          </div>
        </form>

        {/* Antes das telas de conta (botão sem destino):
        <span className="ml-auto shrink-0 rounded-full border border-borda px-4 py-2 text-[13px] font-bold text-texto sm:ml-0">Entrar</span> */}
        <MenuUsuario />
        <MenuCelular />
      </div>
      {/* Marca a página como "rolada" para o cabeçalho ficar mais compacto (04/12/2026) */}
      <EfeitoRolagem />

      {/* antes: className="mx-auto max-w-[1440px] px-5 md:px-10" (no celular o menu está na gaveta) */}
      <nav aria-label="Principal" className="mx-auto hidden max-w-[1440px] px-5 md:block md:px-10">
        {/* antes: className="flex gap-6 overflow-x-auto whitespace-nowrap py-3 text-sm font-semibold" */}
        <div className="cabecalho-menu flex gap-6 overflow-x-auto whitespace-nowrap py-3 text-sm font-semibold">
          {menu.map((m) => (
            // antes: className="text-suave hover:text-neon"
            <Link key={m.label} href={m.href} className="link-menu text-suave transition-colors hover:text-neon">
              {m.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
