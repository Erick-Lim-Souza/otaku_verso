import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BotoesModeracao from "@/components/comunidade/BotoesModeracao";
import { sessaoAtual } from "@/lib/auth";
import { rotaDoAlvo } from "@/lib/comentarios";
import { ehAdmin } from "@/lib/comentarios-servidor";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Moderação", robots: { index: false, follow: false } };

// Moderação dos comentários (04/12/2026). Só abre para os e-mails de ADMIN_EMAILS; para os outros, "não encontrada".
// Mostra os comentários escondidos por 3 denúncias e os que têm alguma denúncia, ainda sem revisão.
export default async function Page() {
  const sessao = await sessaoAtual();
  if (!sessao || !ehAdmin(sessao.user.email)) notFound();

  let fila: {
    id: string;
    texto: string;
    spoiler: boolean;
    oculto: boolean;
    alvoTipo: string;
    alvoId: number;
    createdAt: Date;
    user: { id: string; name: string };
    _count: { denuncias: number };
  }[] = [];
  let erro = false;
  try {
    fila = await prisma.comentario.findMany({
      where: { revisado: false, OR: [{ oculto: true }, { denuncias: { some: {} } }] },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        texto: true,
        spoiler: true,
        oculto: true,
        alvoTipo: true,
        alvoId: true,
        createdAt: true,
        user: { select: { id: true, name: true } },
        _count: { select: { denuncias: true } },
      },
    });
  } catch (e) {
    console.error("Falha ao ler a moderação (o SQL 006 foi rodado?):", e);
    erro = true;
  }

  return (
    <main className="mx-auto flex max-w-[900px] flex-col gap-6 px-5 py-12 md:px-10">
      <header>
        <p className="text-xs font-extrabold tracking-[0.12em] text-neon">EQUIPE</p>
        <h1 className="font-display text-[52px] leading-none tracking-[0.03em]">Moderação</h1>
        <p className="mt-2 text-sm text-suave">
          Comentários denunciados. <strong className="text-texto">Remover</strong> tira da página de vez;{" "}
          <strong className="text-texto">Restaurar</strong> devolve e ele não é mais escondido por denúncias.
        </p>
      </header>

      {erro && <p className="rounded-xl border border-red-400/50 bg-red-500/10 px-4 py-3 text-sm text-red-200">Não deu para ler os comentários. O SQL 006 já foi rodado?</p>}
      {!erro && fila.length === 0 && <p className="text-sm text-suave">Nada para revisar. A comunidade está tranquila. 🌱</p>}

      <ul className="flex flex-col gap-3">
        {fila.map((c) => (
          <li key={c.id} className={`rounded-2xl border p-4 ${c.oculto ? "border-red-400/50 bg-red-500/5" : "border-borda bg-painel"}`}>
            <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              <Link href={`/jogador/${c.user.id}`} className="font-extrabold text-texto hover:text-neon">
                {c.user.name}
              </Link>
              <span className="text-apagado">{c.createdAt.toLocaleString("pt-BR")}</span>
              <span className="font-bold text-estrela">⚑ {c._count.denuncias} denúncia(s)</span>
              {c.oculto && <span className="rounded bg-red-500/20 px-1.5 py-0.5 font-bold text-red-200">escondido</span>}
              {c.spoiler && <span className="rounded bg-estrela/20 px-1.5 py-0.5 font-bold text-estrela">spoiler</span>}
              <Link href={rotaDoAlvo(c.alvoTipo, c.alvoId)} className="font-bold text-neon hover:underline">
                Ver página ↗
              </Link>
            </div>
            <p className="mb-3 whitespace-pre-line break-words text-sm text-texto-2">{c.texto}</p>
            <BotoesModeracao id={c.id} />
          </li>
        ))}
      </ul>
    </main>
  );
}
