import type { Metadata } from "next";
import Link from "next/link";
import LogoOrbita from "@/components/sobre/LogoOrbita";

// export const metadata: Metadata = { title: "Sobre · OtakuVerso" }; // antes do template de título (layout.tsx)
export const metadata: Metadata = {
  title: "Sobre",
  // antes: "Conheça o OtakuVerso: um catálogo feito no Brasil para o mundo para descobrir, organizar e acompanhar animes, mangás e light novels."
  description:
    "Conheça o OtakuVerso: a plataforma otaku feita no Brasil para o mundo. Descubra, organize e acompanhe animes, mangás e light novels, suba de nível e faça parte da comunidade.",
  alternates: { canonical: "/sobre" },
};

// Página Sobre nova (06/12/2026), com texto aprovado pelo Erick e a logo animada no topo.
// A versão anterior (texto simples dentro de PaginaTexto, de 03/12/2026) está no histórico do git (commit 0faec09).

type Bloco = { icone: string; titulo: string; itens: React.ReactNode[] };

const BLOCOS: Bloco[] = [
  {
    icone: "🔭",
    titulo: "O que você encontra aqui",
    itens: [
      <>Um <Link href="/explorar">catálogo</Link> com milhares de obras, com sinopse, personagens, dubladores, trailers e recomendações.</>,
      <><Link href="/ranking">Rankings</Link>, lançamentos da temporada, obras anunciadas e <Link href="/noticias">notícias</Link>.</>,
      <><Link href="/galaxias">Galáxias</Link>: coleções temáticas para descobrir títulos novos.</>,
      <><Link href="/personagens">Personagens</Link>: os mais queridos da comunidade, com favoritos e estrelas.</>,
    ],
  },
  {
    icone: "🎮",
    titulo: "Seu perfil de jogador",
    itens: [
      <><Link href="/minha-lista">Minha Lista</Link>: anime, mangá e light novel, com status, nota e progresso. A obra que já está na sua lista ganha um selo na capa.</>,
      <>XP e níveis: cada obra adicionada, completada ou avaliada te faz subir de nível.</>,
      <>100 <Link href="/conquistas">conquistas</Link> para desbloquear e receber XP.</>,
      <>Raça, classe, universo, foto e moldura para montar o seu jogador.</>,
      <>Perfil público para compartilhar com os amigos.</>,
    ],
  },
  {
    icone: "🤝",
    titulo: "Comunidade",
    itens: [
      <><Link href="/comunidade">Top 100 jogadores</Link> por XP e destaque para quem tem mais conquistas.</>,
      <>Busca de jogadores, pedidos de amizade e lista de amigos.</>,
      <>Comentários nas obras e nos personagens, com aviso de spoiler e moderação para manter o espaço respeitoso (veja as <Link href="/termos#regras-da-comunidade">Regras da comunidade</Link>).</>,
    ],
  },
  {
    icone: "🚀",
    titulo: "O que vem por aí",
    itens: [
      <>Fórum para conversar sobre as obras.</>,
      <>Sinopses traduzidas para o português.</>,
      <>E mais longe no horizonte: editora própria e estúdio de música do OtakuVerso.</>,
    ],
  },
];

const LINKS = "[&_a]:font-bold [&_a]:text-neon [&_a:hover]:text-neon-claro";

export default function Page() {
  return (
    <main className="mx-auto max-w-[1000px] px-5 py-10 md:px-10 md:py-14">
      {/* Topo: logo animada + missão */}
      <section className="aparecer flex flex-col items-center gap-6 text-center md:flex-row md:gap-10 md:text-left">
        <LogoOrbita />
        <div className="flex flex-col gap-4">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-neon">Sobre o OtakuVerso</p>
          <h1 className="font-display text-5xl leading-[0.95] tracking-[0.02em] md:text-6xl">
            A maior plataforma otaku do planeta, <span className="text-neon">feita no Brasil</span> para o mundo
          </h1>
          <p className="text-base leading-[1.75] text-texto-2">
            O OtakuVerso nasceu no Brasil com uma missão grande: ser a maior plataforma otaku do planeta, feita por brasileiros
            para o mundo inteiro. Aqui você descobre, organiza e acompanha animes, mangás e light novels num só lugar, e cada
            passo vira XP no seu perfil de jogador.
          </p>
          <div className="flex flex-wrap justify-center gap-3 md:justify-start">
            <Link href="/explorar" className="rounded-xl bg-neon px-5 py-2.5 font-bold text-neon-escuro transition hover:bg-neon-claro">
              Começar a explorar
            </Link>
            <Link href="/cadastro" className="rounded-xl border border-borda-forte px-5 py-2.5 font-bold transition hover:border-neon">
              Criar meu jogador
            </Link>
          </div>
        </div>
      </section>

      {/* O que tem no site */}
      <section className={`mt-14 grid gap-5 md:grid-cols-2 ${LINKS}`}>
        {BLOCOS.map((b) => (
          <article key={b.titulo} className="rounded-[18px] border border-borda bg-painel p-6 transition hover:border-neon/50">
            <h2 className="flex items-center gap-3 font-display text-3xl tracking-[0.03em]">
              <span aria-hidden="true" className="grid h-11 w-11 place-items-center rounded-xl bg-neon/10 text-2xl">{b.icone}</span>
              {b.titulo}
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-[15px] leading-[1.65] text-texto-2">
              {b.itens.map((item, i) => (
                <li key={i} className="flex gap-2.5">
                  <span aria-hidden="true" className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-neon" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      {/* Avisos importantes */}
      <section className={`mt-5 grid gap-5 md:grid-cols-2 ${LINKS}`}>
        <article className="rounded-[18px] border border-borda bg-fundo-escuro p-6">
          <h2 className="font-display text-3xl tracking-[0.03em]">O que o OtakuVerso não é</h2>
          <p className="mt-3 text-[15px] leading-[1.7] text-texto-2">
            O OtakuVerso é um catálogo e não hospeda episódios nem capítulos. Quando você quiser assistir ou ler, indicamos onde
            a obra está disponível, como serviços de streaming oficiais e sites parceiros.
          </p>
        </article>
        <article className="rounded-[18px] border border-borda bg-fundo-escuro p-6">
          <h2 className="font-display text-3xl tracking-[0.03em]">De onde vêm os dados</h2>
          <p className="mt-3 text-[15px] leading-[1.7] text-texto-2">
            As informações das obras vêm de bases públicas mantidas pela comunidade, principalmente a{" "}
            <a href="https://anilist.co" target="_blank" rel="noopener noreferrer">AniList</a> e o{" "}
            <a href="https://myanimelist.net" target="_blank" rel="noopener noreferrer">MyAnimeList</a> (por meio da Jikan).
            Nomes, marcas e imagens pertencem aos seus respectivos donos.
          </p>
        </article>
      </section>

      <p className={`mt-10 text-center text-sm text-apagado ${LINKS}`}>
        Quer saber como tratamos seus dados? Leia a <Link href="/privacidade">Política de Privacidade</Link> e os{" "}
        <Link href="/termos">Termos de uso</Link>. Última atualização: 6 de dezembro de 2026.
      </p>
    </main>
  );
}
