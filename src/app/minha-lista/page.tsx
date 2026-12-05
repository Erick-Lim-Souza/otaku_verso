import type { Metadata } from "next";
// import Image from "next/image"; // antes de 05/12/2026
import Image from "@/components/ui/Imagem"; // com plano B quando a imagem falha
import Link from "next/link";
import { redirect } from "next/navigation";
import AvisoSemBanco from "@/components/conta/AvisoSemBanco";
import AparecerAoRolar from "@/components/ui/AparecerAoRolar";
import { formato, rotaDaMidia } from "@/lib/apis/anilist";
import { sessaoAtual } from "@/lib/auth";
import { bancoConfigurado } from "@/lib/db";
import { COR_STATUS, nomeStatus, STATUS_LISTA, type TipoLista } from "@/lib/lista";
import { itensDaLista, resumoDaLista } from "@/lib/lista-servidor";

export const metadata: Metadata = { title: "Minha Lista", robots: { index: false, follow: false } };

const ABAS: { valor: string; tipo: TipoLista; rotulo: string }[] = [
  { valor: "anime", tipo: "ANIME", rotulo: "Animes" },
  { valor: "manga", tipo: "MANGA", rotulo: "Mangás" },
  { valor: "novel", tipo: "NOVEL", rotulo: "Light Novels" },
];

const um = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function Page(props: PageProps<"/minha-lista">) {
  const sp = await props.searchParams;
  const sessao = await sessaoAtual();
  if (bancoConfigurado && !sessao) redirect("/entrar?voltar=/minha-lista");

  const aba = ABAS.find((a) => a.valor === um(sp.tipo)) ?? ABAS[0];
  const filtro = STATUS_LISTA.find((s) => s === um(sp.status)) ?? null;

  const [itens, resumo] = sessao
    ? await Promise.all([itensDaLista(sessao.user.id, aba.tipo), resumoDaLista(sessao.user.id)])
    : [[], null];
  const visiveis = filtro ? itens.filter((i) => i.status === filtro) : itens;
  const url = (tipo: string, status: string | null) => `/minha-lista?tipo=${tipo}${status ? `&status=${status}` : ""}`;

  return (
    <main className="mx-auto flex max-w-[1440px] flex-col gap-7 px-5 py-12 md:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-[56px] leading-none tracking-[0.03em]">Minha Lista</h1>
        {resumo && <p className="text-sm text-suave">{resumo.total} obras · {resumo.xp} XP</p>}
      </div>
      {!bancoConfigurado && <AvisoSemBanco />}

      {/* Abas por tipo */}
      <nav aria-label="Tipo de obra" className="flex flex-wrap gap-2">
        {ABAS.map((a) => (
          <Link
            key={a.valor}
            href={url(a.valor, null)}
            aria-current={a.valor === aba.valor ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              a.valor === aba.valor ? "bg-neon text-neon-escuro" : "border border-borda text-suave hover:border-neon hover:text-neon"
            }`}
          >
            {a.rotulo} <span className="opacity-70">({resumo?.porTipo[a.tipo] ?? 0})</span>
          </Link>
        ))}
      </nav>

      {/* Filtro por status */}
      <nav aria-label="Status" className="flex flex-wrap gap-2 text-[13px]">
        <Link
          href={url(aba.valor, null)}
          className={`rounded-full px-3 py-1.5 font-bold ${!filtro ? "bg-white/10 text-texto" : "text-suave hover:text-neon"}`}
        >
          Todos
        </Link>
        {STATUS_LISTA.map((s) => (
          <Link
            key={s}
            href={url(aba.valor, s)}
            className={`rounded-full px-3 py-1.5 font-bold ${filtro === s ? "bg-white/10 text-texto" : "text-suave hover:text-neon"}`}
          >
            {nomeStatus(s, aba.tipo)} <span className="opacity-60">({resumo?.porStatus[`${aba.tipo}:${s}`] ?? 0})</span>
          </Link>
        ))}
      </nav>

      {visiveis.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-borda-forte p-10 text-center">
          <p className="font-display text-3xl tracking-[0.04em]">Nada por aqui ainda</p>
          <p className="mt-2 text-sm text-suave">Abra uma obra e clique em “Adicionar à lista”.</p>
          <Link href={`/explorar?tipo=${aba.valor}`} className="mt-4 inline-block text-sm font-bold text-neon hover:text-neon-claro">
            Explorar {aba.rotulo.toLowerCase()} →
          </Link>
        </div>
      ) : (
        <AparecerAoRolar className="cascata grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-5">
          {visiveis.map((i) => (
            <Link
              key={i.id}
              href={rotaDaMidia({ id: i.mediaId, type: i.tipo === "ANIME" ? "ANIME" : "MANGA", format: i.tipo === "NOVEL" ? "NOVEL" : i.formato })}
              className="card-obra group block overflow-hidden rounded-[14px] border border-borda bg-painel"
            >
              <div className="relative aspect-[2/3] overflow-hidden bg-[#173A2A]">
                {i.capa && (
                  <Image src={i.capa} alt={`Capa de ${i.titulo}`} fill sizes="(max-width: 768px) 45vw, 180px" className="card-obra-capa object-cover" />
                )}
                <span className={`absolute left-2 top-2 rounded-md px-2 py-0.5 text-[11px] font-extrabold ${COR_STATUS[i.status] ?? "bg-white/20"}`}>
                  {nomeStatus(i.status, i.tipo)}
                </span>
                {i.nota && (
                  <span className="absolute right-2 top-2 rounded-md bg-black/60 px-2 py-0.5 text-xs font-bold text-estrela">★ {i.nota}</span>
                )}
              </div>
              <div className="px-3 pb-3 pt-2.5">
                <h2 className="truncate font-display text-[19px] tracking-[0.02em]">{i.titulo}</h2>
                <p className="text-xs text-apagado">
                  {[formato(i.formato), `${i.progresso}${i.total ? `/${i.total}` : ""} ${i.tipo === "ANIME" ? "ep." : "cap."}`].filter(Boolean).join(" · ")}
                </p>
                {i.total ? (
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-fundo-escuro" aria-hidden="true">
                    <div className="h-full bg-neon" style={{ width: `${Math.round((i.progresso / i.total) * 100)}%` }} />
                  </div>
                ) : null}
              </div>
            </Link>
          ))}
        </AparecerAoRolar>
      )}
    </main>
  );
}
