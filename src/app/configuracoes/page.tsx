import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AvisoSemBanco from "@/components/conta/AvisoSemBanco";
import FormConfiguracoes, { type DadosConfig } from "@/components/conta/FormConfiguracoes";
import SecaoFoto from "@/components/conta/SecaoFoto";
import SecaoPerfilPublico from "@/components/conta/SecaoPerfilPublico";
import { sessaoAtual } from "@/lib/auth";
import { bancoConfigurado } from "@/lib/db";
import { perfilEhPublico } from "@/lib/jogador-publico";
import { mensagemConvite } from "@/lib/conquistas";
import { conquistasDoJogador } from "@/lib/conquistas-servidor";
import { nivelDoXp } from "@/lib/jogador";

export const metadata: Metadata = { title: "Configurações", robots: { index: false, follow: false } };

// Dados de exemplo, só para ver a tela enquanto o banco não está configurado.
const EXEMPLO: DadosConfig = {
  nick: "Viajante",
  email: "voce@email.com",
  universo: "Isekai",
  raca: "Elfo",
  classe: "Mago",
  genero: "",
  nascimento: "2000-01-01",
  mostrarAdulto: false,
  idiomaTitulos: "romaji",
};

export default async function Page() {
  const sessao = await sessaoAtual();
  if (bancoConfigurado && !sessao) redirect("/entrar?voltar=/configuracoes");

  const u = sessao?.user;
  const inicial: DadosConfig = u
    ? {
        nick: u.name,
        email: u.email,
        universo: u.universo ?? "",
        raca: u.raca ?? "",
        classe: u.classe ?? "",
        genero: u.genero ?? "",
        nascimento: u.nascimento ?? "",
        mostrarAdulto: u.mostrarAdulto ?? false,
        idiomaTitulos: u.idiomaTitulos ?? "romaji",
      }
    : EXEMPLO;
  const publico = u ? await perfilEhPublico(u.id) : false;
  // Convite do compartilhar (04/12/2026): nível e conquistas atuais do jogador
  // antes: resumoDaLista + avaliarConquistas({ ...r }) (16 conquistas só da lista)
  const r = u ? await conquistasDoJogador(u.id) : null;
  const mensagem =
    u && r ? mensagemConvite(u.name, nivelDoXp(r.estatisticas.xp).nivel, r.conquistas.filter((c) => c.liberada).length) : undefined;

  return (
    <main className="mx-auto flex max-w-[900px] flex-col gap-6 px-5 py-12 md:px-10">
      <h1 className="font-display text-[52px] leading-none tracking-[0.03em]">Configurações</h1>
      {!bancoConfigurado && <AvisoSemBanco />}
      {/* <SecaoFoto foto={u?.image ?? null} classe={inicial.classe} bancoPronto={bancoConfigurado} /> antes da Aparência */}
      <SecaoFoto foto={u?.image ?? null} classe={inicial.classe} moldura={u?.moldura ?? null} bancoPronto={bancoConfigurado} />
      {/* Perfil público (04/12/2026) */}
      <SecaoPerfilPublico userId={u?.id ?? "exemplo"} publico={publico} bancoPronto={bancoConfigurado && !!u} mensagem={mensagem} />
      <FormConfiguracoes inicial={inicial} bancoPronto={bancoConfigurado} />
    </main>
  );
}
