import Link from "next/link";
import Logo from "./Logo";
import { BIBLIOTECA_ISEKAI_URL } from "@/lib/parceiros";

// ---------------------------------------------------------------------------
// Rodapé da Etapa 1 (substituído pelo "rodapé de respeito" abaixo):
//
// const colunas = [
//   { titulo: "Navegar", itens: ["Populares", "Temporada", "Em breve"] },
//   { titulo: "Gêneros", itens: ["Ação", "Romance", "Isekai"] },
//   { titulo: "Formatos", itens: ["Animes", "Mangás", "Light Novels"] },
// ];
//
// export default function Footer() {
//   return (
//     <footer className="border-t border-borda bg-fundo-escuro">
//       <div className="mx-auto grid max-w-[1440px] grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-6 p-10 text-sm">
//         <div>
//           <p className="font-display text-[26px] text-neon">OTAKUVERSO</p>
//           <p className="mt-1.5 text-apagado">Seu ecossistema nerd.</p>
//           <p className="mt-4 text-xs text-apagado">Dados das obras: AniList.</p>
//         </div>
//         {colunas.map((c) => ( ...títulos e itens sem link... ))}
//       </div>
//     </footer>
//   );
// }
// ---------------------------------------------------------------------------

type ItemLink = { rotulo: string; href: string; externo?: boolean };

const colunas: { titulo: string; links: ItemLink[] }[] = [
  {
    titulo: "Explorar",
    links: [
      { rotulo: "Animes", href: "/explorar?tipo=anime" },
      { rotulo: "Mangás", href: "/explorar?tipo=manga" },
      { rotulo: "Light Novels", href: "/explorar?tipo=novel" },
      { rotulo: "Temporada", href: "/explorar?tipo=anime&temporada=atual" },
      { rotulo: "Em breve", href: "/em-breve" },
      { rotulo: "Ranking", href: "/ranking" },
    ],
  },
  {
    titulo: "Descobrir",
    links: [
      { rotulo: "Galáxias", href: "/galaxias" },
      { rotulo: "Notícias", href: "/noticias" },
      { rotulo: "Personagens", href: "/personagens" },
      { rotulo: "Ação", href: "/explorar?tipo=anime&genero=Action" },
      { rotulo: "Romance", href: "/explorar?tipo=anime&genero=Romance" },
      { rotulo: "Fantasia", href: "/explorar?tipo=anime&genero=Fantasy" },
      { rotulo: "Isekai", href: "/galaxias/isekai" },
    ],
  },
  {
    titulo: "Parceiros",
    links: [{ rotulo: "Biblioteca Isekai ↗", href: BIBLIOTECA_ISEKAI_URL, externo: true }],
  },
  {
    titulo: "Institucional",
    links: [
      { rotulo: "Sobre o OtakuVerso", href: "/sobre" },
      { rotulo: "Termos de uso", href: "/termos" },
      { rotulo: "Privacidade", href: "/privacidade" },
    ],
  },
];

const estiloLink = "text-suave transition hover:text-neon";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-borda bg-fundo-escuro">
      {/* Faixa de cima: marca e missão */}
      <div className="border-b border-borda">
        {/* antes: py-10 / gap-6 — mais respiro a pedido do Erick */}
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-8 px-5 py-12 md:px-10">
          <div className="flex max-w-xl flex-col gap-3">
            <Logo tamanho="grande" />
            <p className="font-display text-2xl tracking-[0.04em] text-texto">Feito no Brasil para o mundo.</p>
            <p className="text-sm leading-relaxed text-suave">
              Organize e descubra animes, mangás e light novels num só lugar. O OtakuVerso é um catálogo: aqui você encontra a
              obra, acompanha o que está vendo e descobre onde assistir ou ler.
            </p>
          </div>
          {/* Antes das telas de conta:
          <span className="inline-flex h-12 items-center rounded-xl border-2 border-neon px-6 text-[15px] font-extrabold text-neon">
            Criar conta grátis · em breve
          </span> */}
          <Link
            href="/cadastro"
            className="inline-flex h-12 items-center rounded-xl border-2 border-neon px-6 text-[15px] font-extrabold text-neon transition hover:bg-neon hover:text-neon-escuro"
          >
            Criar conta grátis
          </Link>
        </div>
      </div>

      {/* Colunas de links */}
      {/* antes: gap-8 py-10 */}
      <nav aria-label="Rodapé" className="mx-auto grid max-w-[1440px] grid-cols-2 gap-x-8 gap-y-10 px-5 py-12 text-sm md:grid-cols-4 md:px-10">
        {colunas.map((c) => (
          <div key={c.titulo} className="flex flex-col gap-2.5">
            <p className="mb-1 text-xs font-extrabold tracking-[0.12em] text-neon">{c.titulo.toUpperCase()}</p>
            {c.links.map((l) =>
              l.externo ? (
                <a key={l.rotulo} href={l.href} target="_blank" rel="noopener noreferrer" className={estiloLink}>
                  {l.rotulo}
                </a>
              ) : (
                <Link key={l.rotulo} href={l.href} className={estiloLink}>
                  {l.rotulo}
                </Link>
              ),
            )}
          </div>
        ))}
      </nav>

      {/* Barra final */}
      <div className="border-t border-borda">
        {/* antes: gap-4 py-6 */}
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-6 px-5 py-8 text-xs leading-relaxed text-apagado md:px-10">
          <div className="flex flex-col gap-1">
            <p>© {new Date().getFullYear()} OtakuVerso. Todos os direitos reservados.</p>
            <p>
              Dados das obras:{" "}
              <a href="https://anilist.co" target="_blank" rel="noopener noreferrer" className="underline hover:text-neon">
                AniList
              </a>{" "}
              e{" "}
              <a href="https://myanimelist.net" target="_blank" rel="noopener noreferrer" className="underline hover:text-neon">
                MyAnimeList
              </a>{" "}
              (via Jikan).
            </p>
            <p>O OtakuVerso não hospeda obras. Nomes, marcas e imagens pertencem aos seus respectivos donos.</p>
          </div>
          <a href="#" className="rounded-lg border border-borda-forte px-4 py-2 font-bold text-suave hover:border-neon hover:text-neon">
            ↑ Voltar ao topo
          </a>
        </div>
      </div>
    </footer>
  );
}
