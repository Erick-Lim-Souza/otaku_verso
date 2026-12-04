import type { Metadata } from "next";
import Link from "next/link";
import PaginaTexto from "@/components/layout/PaginaTexto";

// export const metadata: Metadata = { title: "Termos de uso · OtakuVerso" }; // antes do template de título (layout.tsx)
export const metadata: Metadata = {
  title: "Termos de uso",
  description: "As regras de uso do OtakuVerso.",
  alternates: { canonical: "/termos" },
};

// TEXTO-BASE: o Erick vai revisar antes de publicar. Recomendado passar por um advogado.
export default function Page() {
  return (
    <PaginaTexto titulo="Termos de uso" atualizado="4 de dezembro de 2026">
      <p>
        Ao usar o OtakuVerso, você concorda com estes termos. Se não concordar com algum ponto, por favor não use o site.
      </p>

      <h2>1. O serviço</h2>
      <p>
        O OtakuVerso é um catálogo para organizar e descobrir animes, mangás, light novels e outras obras. O site não hospeda,
        não transmite e não distribui episódios, capítulos ou arquivos das obras.
      </p>

      <h2>2. Conteúdo de terceiros</h2>
      <p>
        Informações, capas e imagens das obras vêm de bases públicas, como a AniList e o MyAnimeList, e pertencem aos seus
        respectivos donos. Os links para outros sites, como serviços de streaming e sites parceiros, são oferecidos por
        conveniência. O OtakuVerso não controla esses sites e não responde pelo conteúdo deles.
      </p>

      <h2>3. Sua conta</h2>
      <p>
        Quando as contas estiverem disponíveis, você será responsável por manter sua senha em segurança e pelas atividades
        feitas na sua conta. Você pode encerrar sua conta quando quiser.
      </p>

      <h2>4. Boa convivência</h2>
      <ul>
        <li>Não publique conteúdo ilegal, ofensivo, discriminatório ou que viole direitos de terceiros.</li>
        <li>Não tente invadir, sobrecarregar ou copiar o site de forma automatizada.</li>
        <li>Respeite os outros membros da comunidade.</li>
      </ul>
      <p>Contas que descumprirem estas regras podem ser suspensas ou removidas.</p>

      {/* Regras da comunidade (04/12/2026): valem para os comentários em obras e personagens */}
      <h2 id="regras-da-comunidade">Regras da comunidade</h2>
      <p>Os comentários em obras e personagens são o espaço de todo mundo. Para continuar um lugar bom:</p>
      <ul>
        <li>Respeite as pessoas: nada de ofensas, ataques, preconceito ou assédio.</li>
        <li>
          Marque <strong>Contém spoiler</strong> quando contar algo da história. O texto fica embaçado até a pessoa decidir ver.
        </li>
        <li>Links não são aceitos nos comentários, para evitar spam e golpes.</li>
        <li>Cada comentário tem até 500 caracteres. Dá para comentar uma vez a cada 30 segundos, até 30 vezes por dia.</li>
        <li>Não divulgue sites de leitura ou de episódios piratas.</li>
        <li>
          Viu algo errado? Toque em <strong>Denunciar</strong>. Com 3 denúncias o comentário some na hora e vai para revisão da
          equipe, que decide se ele volta ou é removido.
        </li>
        <li>Você pode apagar os seus próprios comentários quando quiser.</li>
      </ul>

      <h2>5. Mudanças</h2>
      <p>
        Estes termos podem mudar com a evolução do OtakuVerso. Quando houver mudanças importantes, avisaremos no site. A data no
        topo da página mostra a versão em vigor.
      </p>

      <h2>6. Privacidade</h2>
      <p>
        O tratamento dos seus dados está descrito na <Link href="/privacidade">Política de Privacidade</Link>.
      </p>
    </PaginaTexto>
  );
}
