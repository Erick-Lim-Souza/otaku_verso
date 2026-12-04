import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AvisoSemBanco from "@/components/conta/AvisoSemBanco";
import PainelConquistas from "@/components/conquistas/PainelConquistas";
import { sessaoAtual } from "@/lib/auth";
import { avaliarConquistas, ESTATISTICAS_VAZIAS, type Estatisticas } from "@/lib/conquistas";
import { conquistasDoJogador } from "@/lib/conquistas-servidor";
import { bancoConfigurado } from "@/lib/db";

export const metadata: Metadata = { title: "Conquistas", robots: { index: false, follow: false } };

// Números de exemplo, só para ver a tela enquanto o banco não está configurado.
// antes: { total: 12, completos: 3, comNota: 4, xp: 260, porTipo: { ANIME: 8, MANGA: 4, NOVEL: 0 } }
const EXEMPLO: Estatisticas = {
  ...ESTATISTICAS_VAZIAS,
  total: 12,
  completos: 3,
  comNota: 4,
  xp: 260,
  porTipo: { ANIME: 8, MANGA: 4, NOVEL: 0 },
  episodios: 64,
  capitulos: 120,
};

// Conquistas e nível (04/12/2026). Desde 04/12/2026 são 100 conquistas, cada uma com XP para receber.
// A tela em si (barra de XP, botões "Receber") fica em PainelConquistas, que roda no navegador.
export default async function Page() {
  const sessao = await sessaoAtual();
  if (bancoConfigurado && !sessao) redirect("/entrar?voltar=/conquistas");

  const dados = sessao ? await conquistasDoJogador(sessao.user.id) : null;
  const conquistas = dados?.conquistas ?? avaliarConquistas(EXEMPLO);
  const xp = dados?.estatisticas.xp ?? EXEMPLO.xp;

  return (
    <main className="mx-auto flex max-w-[1100px] flex-col gap-8 px-5 py-12 md:px-10">
      {!bancoConfigurado && <AvisoSemBanco />}
      <PainelConquistas inicial={conquistas} xpInicial={xp} podeReceber={Boolean(dados)} />
      <Link href="/minha-lista" className="self-start rounded-xl bg-neon px-5 py-2.5 text-sm font-extrabold text-neon-escuro transition hover:scale-[1.03] hover:bg-neon-claro active:scale-[0.97]">
        Ir para a Minha Lista →
      </Link>
    </main>
  );
}
