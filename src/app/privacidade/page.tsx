import type { Metadata } from "next";
import PaginaTexto from "@/components/layout/PaginaTexto";

// export const metadata: Metadata = { title: "Privacidade · OtakuVerso" }; // antes do template de título (layout.tsx)
export const metadata: Metadata = {
  title: "Privacidade",
  description: "Como o OtakuVerso coleta, usa e protege os seus dados.",
  alternates: { canonical: "/privacidade" },
};

// TEXTO-BASE: o Erick vai revisar antes de publicar. Falta definir o canal de contato (e-mail) para pedidos da LGPD.
export default function Page() {
  return (
    <PaginaTexto titulo="Política de Privacidade" atualizado="3 de dezembro de 2026">
      <p>
        Esta política explica quais dados o OtakuVerso coleta, por que coleta e quais são os seus direitos, de acordo com a Lei
        Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018).
      </p>

      <h2>1. Hoje, sem conta</h2>
      <p>
        Por enquanto o OtakuVerso não tem cadastro. Você pode navegar pelo catálogo sem informar nenhum dado pessoal.
      </p>

      <h2>2. Quando as contas chegarem</h2>
      <p>Ao criar uma conta, vamos guardar apenas o necessário para o serviço funcionar:</p>
      <ul>
        <li>nome de usuário, e-mail e senha (guardada de forma criptografada);</li>
        <li>foto de perfil e preferências, se você quiser informar;</li>
        <li>suas listas, notas e progresso nas obras.</li>
      </ul>
      <p>Esses dados servem para manter sua conta, suas listas e sua experiência no site. Não vendemos seus dados.</p>

      <h2>3. Cookies</h2>
      <p>
        Usamos apenas cookies essenciais, por exemplo para manter você conectado. Se um dia usarmos cookies de medição ou
        publicidade, vamos pedir sua permissão antes.
      </p>

      <h2>4. Serviços de terceiros</h2>
      <p>
        Capas e imagens são carregadas dos servidores da AniList e do MyAnimeList, e os trailers vêm do YouTube (no modo de
        privacidade reforçada). Ao abrir essas imagens e vídeos, seu navegador se conecta a esses serviços, que têm suas
        próprias políticas de privacidade.
      </p>

      <h2>5. Seus direitos</h2>
      <p>
        Você pode pedir acesso, correção, exportação ou exclusão dos seus dados a qualquer momento. Quando as contas estiverem
        disponíveis, boa parte disso poderá ser feita direto nas Configurações. O canal de contato para pedidos de privacidade
        será informado aqui em breve.
      </p>

      <h2>6. Mudanças</h2>
      <p>Esta política pode ser atualizada. A data no topo da página mostra a versão em vigor.</p>
    </PaginaTexto>
  );
}
