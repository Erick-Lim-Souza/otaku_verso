import type { Metadata } from "next";
import Link from "next/link";
import PaginaTexto from "@/components/layout/PaginaTexto";

// export const metadata: Metadata = { title: "Sobre · OtakuVerso" }; // antes do template de título (layout.tsx)
export const metadata: Metadata = {
  title: "Sobre",
  description: "Conheça o OtakuVerso: um catálogo feito no Brasil para o mundo para descobrir, organizar e acompanhar animes, mangás e light novels.",
  alternates: { canonical: "/sobre" },
};

// TEXTO-BASE: o Erick vai revisar antes de publicar.
export default function Page() {
  return (
    <PaginaTexto titulo="Sobre o OtakuVerso" atualizado="3 de dezembro de 2026">
      <p>
        O OtakuVerso nasceu no Brasil com uma missão grande: ser a maior plataforma otaku do planeta, feita aqui para o mundo
        inteiro. Um lugar para organizar e descobrir animes, mangás e light novels, e no futuro também quadrinhos, filmes e
        muito mais.
      </p>

      <h2>O que você encontra aqui</h2>
      <ul>
        <li>Um catálogo com milhares de obras, com sinopse, personagens, dubladores, trailers e recomendações.</li>
        <li>Rankings, lançamentos da temporada, obras anunciadas e notícias.</li>
        <li>Galáxias: coleções temáticas para descobrir títulos novos.</li>
        <li>Em breve: contas gratuitas, listas pessoais, notas, níveis e conquistas.</li>
      </ul>

      <h2>O que o OtakuVerso não é</h2>
      <p>
        O OtakuVerso é um catálogo e não hospeda episódios nem capítulos. Quando você quiser assistir ou ler, indicamos onde a
        obra está disponível, como serviços de streaming oficiais e sites parceiros.
      </p>

      <h2>De onde vêm os dados</h2>
      <p>
        As informações das obras vêm de bases públicas mantidas pela comunidade, principalmente a{" "}
        <a href="https://anilist.co" target="_blank" rel="noopener noreferrer">
          AniList
        </a>{" "}
        e o{" "}
        <a href="https://myanimelist.net" target="_blank" rel="noopener noreferrer">
          MyAnimeList
        </a>{" "}
        (por meio da Jikan). Nomes, marcas e imagens pertencem aos seus respectivos donos.
      </p>

      <p>
        Quer saber como tratamos seus dados? Leia a <Link href="/privacidade">Política de Privacidade</Link> e os{" "}
        <Link href="/termos">Termos de uso</Link>.
      </p>
    </PaginaTexto>
  );
}
