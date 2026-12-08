import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AvisoSemBanco from "@/components/conta/AvisoSemBanco";
import FormConfiguracoes, { type DadosConfig } from "@/components/conta/FormConfiguracoes";
import SecaoFoto from "@/components/conta/SecaoFoto";
import SecaoPerfilPublico from "@/components/conta/SecaoPerfilPublico";
import AbasConfiguracoes from "@/components/conta/AbasConfiguracoes";
import SecaoNotificacoes from "@/components/conta/SecaoNotificacoes";
import { ABAS_CONFIG, lerAba } from "@/lib/abas-configuracoes";
import { PREFERENCIAS_PADRAO } from "@/lib/notificacoes";
import { preferenciasDe } from "@/lib/notificacoes-servidor";
import { sessaoAtual } from "@/lib/auth";
import { bancoConfigurado } from "@/lib/db";
import { perfilEhPublico } from "@/lib/jogador-publico";
import { mensagemConvite } from "@/lib/conquistas";
import { conquistasDoJogador } from "@/lib/conquistas-servidor";
import { nivelDoXp } from "@/lib/jogador";
import { progressoDasEstatisticas } from "@/lib/molduras";
import SecaoVitrine from "@/components/perfil/SecaoVitrine";
import { obrasParaEscolher, vitrineDe } from "@/lib/vitrine-servidor";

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

// antes: export default async function Page() { (tela única, sem abas)
// 08/12/2026: Configurações em abas. ?aba=perfil|jogador|conteudo|notificacoes|seguranca
export default async function Page(props: PageProps<"/configuracoes">) {
  const aba = lerAba((await props.searchParams).aba);
  const sessao = await sessaoAtual();
  const voltar = aba === "perfil" ? "/configuracoes" : `/configuracoes?aba=${aba}`;
  if (bancoConfigurado && !sessao) redirect(`/entrar?voltar=${encodeURIComponent(voltar)}`);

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
  // Cada aba busca só o que mostra (08/12/2026)
  const publico = u && aba === "perfil" ? await perfilEhPublico(u.id) : false;
  // Convite do compartilhar (04/12/2026): nível e conquistas atuais do jogador
  // antes: resumoDaLista + avaliarConquistas({ ...r }) (16 conquistas só da lista)
  // antes (08/12/2026): const r = u && aba === "perfil" ? await conquistasDoJogador(u.id) : null;
  const r = u && (aba === "perfil" || aba === "vitrine") ? await conquistasDoJogador(u.id) : null;
  // Vitrine do perfil (08/12/2026): capa, Top 5 obras e conquistas fixadas
  const [vitrine, opcoesObras] = u && aba === "vitrine" ? await Promise.all([vitrineDe(u.id), obrasParaEscolher(u.id)]) : [null, []];
  const prefsNotif = u && aba === "notificacoes" ? await preferenciasDe(u.id) : PREFERENCIAS_PADRAO;
  const tituloAba = ABAS_CONFIG.find((a) => a.id === aba)?.rotulo ?? "";
  const mensagem =
    u && r ? mensagemConvite(u.name, nivelDoXp(r.estatisticas.xp).nivel, r.conquistas.filter((c) => c.liberada).length) : undefined;

  // Antes (08/12/2026) era uma coluna só: Foto, Perfil público e o FormConfiguracoes inteiro
  // (Conta, Jogador, Preferências, Senha e Zona de perigo) em <main className="mx-auto flex max-w-[900px] ...">.
  return (
    <main className="mx-auto flex max-w-[1100px] flex-col gap-6 px-5 py-12 md:px-10">
      <h1 className="font-display text-[52px] leading-none tracking-[0.03em]">Configurações</h1>
      {!bancoConfigurado && <AvisoSemBanco />}
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-8">
        <AbasConfiguracoes atual={aba} />
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <h2 className="sr-only">{tituloAba}</h2>
          {aba === "perfil" && (
            <>
              {/* <SecaoFoto foto={u?.image ?? null} classe={inicial.classe} bancoPronto={bancoConfigurado} /> antes da Aparência */}
              {/* antes (08/12/2026): sem progresso={...}; agora as molduras travam por nível ou meta */}
              <SecaoFoto
                foto={u?.image ?? null}
                classe={inicial.classe}
                moldura={u?.moldura ?? null}
                bancoPronto={bancoConfigurado}
                progresso={r ? progressoDasEstatisticas(r.estatisticas) : undefined}
              />
            </>
          )}
          {/* antes (08/12/2026): só Notificações tinha formulário próprio; agora a Vitrine também */}
          {aba === "vitrine" ? (
            <SecaoVitrine
              bancoPronto={bancoConfigurado && !!u}
              capa={vitrine?.capa ?? null}
              obras={vitrine?.obras.map((o) => o.mediaId) ?? []}
              opcoesObras={opcoesObras.map((o) => ({ mediaId: o.mediaId, tipo: o.tipo, titulo: o.titulo, capa: o.capa }))}
              fixadas={vitrine?.fixadas ?? []}
              opcoesConquistas={(r?.conquistas ?? [])
                .filter((c) => c.liberada)
                .sort((a, b) => b.xp - a.xp)
                .map((c) => ({ id: c.id, nome: c.nome, icone: c.icone, nivel: c.nivel }))}
            />
          ) : aba === "notificacoes" ? (
            <SecaoNotificacoes inicial={prefsNotif} bancoPronto={bancoConfigurado && !!u} />
          ) : (
            <FormConfiguracoes inicial={inicial} bancoPronto={bancoConfigurado} aba={aba} />
          )}
          {aba === "perfil" && (
            // Perfil público (04/12/2026)
            <SecaoPerfilPublico userId={u?.id ?? "exemplo"} publico={publico} bancoPronto={bancoConfigurado && !!u} mensagem={mensagem} />
          )}
        </div>
      </div>
    </main>
  );
}
