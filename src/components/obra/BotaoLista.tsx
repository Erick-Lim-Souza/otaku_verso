"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { conferirConquistas } from "@/lib/janelas";
import { avisarListaMudou } from "@/components/lista/SeloNaLista";
import { removerDaLista, salvarNaLista } from "@/app/acoes/lista";
import { COR_STATUS, nomeStatus, STATUS_LISTA, type ItemDaLista, type ObraParaLista, type StatusLista } from "@/lib/lista";
import { CarregandoTela } from "@/components/ui/CarregandoPlaneta";
import ModalAviso, { type Aviso } from "@/components/ui/ModalAviso";

// Botão "Adicionar à lista" da página da obra, com painel de status, nota e progresso.
export default function BotaoLista({
  obra,
  inicial,
  logado,
}: {
  obra: ObraParaLista;
  inicial: ItemDaLista | null;
  logado: boolean;
}) {
  const router = useRouter();
  const caminho = usePathname();
  const [item, setItem] = useState<ItemDaLista | null>(inicial);
  const [aberto, setAberto] = useState(false);
  const [rascunho, setRascunho] = useState<ItemDaLista>(inicial ?? { status: "PLANEJADO", nota: null, progresso: 0 });
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [salvando, iniciar] = useTransition();

  const unidade = obra.tipo === "ANIME" ? "episódios" : "capítulos";
  const estiloPrincipal =
    "inline-flex h-12 w-fit items-center gap-2 rounded-xl px-[22px] text-[15px] font-extrabold transition hover:scale-[1.03] active:scale-[0.97]";

  if (!logado) {
    return (
      <Link
        href={`/entrar?voltar=${encodeURIComponent(caminho)}`}
        className={`${estiloPrincipal} border-2 border-neon text-neon hover:bg-neon hover:text-neon-escuro`}
      >
        ＋ Entre para adicionar à lista
      </Link>
    );
  }

  function salvar() {
    iniciar(async () => {
      const r = await salvarNaLista(obra, rascunho);
      if (!r.ok) return setAviso({ tipo: "erro", titulo: "Não deu certo", mensagem: r.erro });
      const completo = rascunho.status === "COMPLETO" && obra.total ? { ...rascunho, progresso: obra.total } : rascunho;
      setItem(completo);
      setRascunho(completo);
      setAberto(false);
      router.refresh();
      conferirConquistas(); // alguma conquista nova? (04/12/2026)
      avisarListaMudou(); // atualiza os selos "está na sua lista" (05/12/2026)
    });
  }

  function remover() {
    setAviso({
      tipo: "confirmar",
      titulo: "Remover da lista?",
      mensagem: `"${obra.titulo}" sai da sua lista, junto com a nota e o progresso.`,
      textoConfirmar: "Remover",
      aoConfirmar: () =>
        iniciar(async () => {
          const r = await removerDaLista(obra.mediaId);
          if (!r.ok) return setAviso({ tipo: "erro", titulo: "Não deu certo", mensagem: r.erro });
          setItem(null);
          setRascunho({ status: "PLANEJADO", nota: null, progresso: 0 });
          setAberto(false);
          router.refresh();
          conferirConquistas(); // alguma conquista nova? (04/12/2026)
          avisarListaMudou(); // atualiza os selos "está na sua lista" (05/12/2026)
        }),
    });
  }

  const mudarProgresso = (v: number) =>
    setRascunho((r) => ({ ...r, progresso: Math.max(0, obra.total ? Math.min(v, obra.total) : v) }));

  // O painel abre logo abaixo do botão (não flutua: o topo da página corta o que passa da borda)
  return (
    <div>
      {item ? (
        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          aria-expanded={aberto}
          className={`${estiloPrincipal} border-2 border-neon bg-neon/10 text-neon hover:bg-neon/20`}
        >
          ✓ Na lista: {nomeStatus(item.status, obra.tipo)}
          {item.nota ? <span className="text-estrela">· ★ {item.nota}</span> : null}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          aria-expanded={aberto}
          className={`${estiloPrincipal} border-2 border-neon text-neon hover:bg-neon hover:text-neon-escuro`}
        >
          ＋ Adicionar à lista
        </button>
      )}

      {aberto && (
        <div className="anim-surgir-rapido mt-3 w-[min(92vw,380px)] rounded-2xl border border-borda bg-painel p-5 shadow-[0_20px_60px_rgba(0,0,0,0.55)]">
          <p className="mb-2 text-xs font-bold tracking-[0.06em] text-suave">STATUS</p>
          <div className="flex flex-wrap gap-2">
            {STATUS_LISTA.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={rascunho.status === s}
                onClick={() => setRascunho((r) => ({ ...r, status: s as StatusLista }))}
                className={`rounded-full border px-3 py-1.5 text-[13px] font-bold transition ${
                  rascunho.status === s ? `border-transparent ${COR_STATUS[s]}` : "border-borda text-suave hover:border-neon hover:text-neon"
                }`}
              >
                {nomeStatus(s, obra.tipo)}
              </button>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-xs font-bold tracking-[0.06em] text-suave">
              SUA NOTA
              <select
                value={rascunho.nota ?? ""}
                onChange={(e) => setRascunho((r) => ({ ...r, nota: e.target.value ? Number(e.target.value) : null }))}
                className="h-10 rounded-[10px] border border-borda bg-fundo-escuro px-2 text-sm font-normal text-texto outline-none focus:border-neon"
              >
                <option value="">Sem nota</option>
                {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    ★ {n}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex flex-col gap-1.5 text-xs font-bold tracking-[0.06em] text-suave">
              <span>{unidade.toUpperCase()}</span>
              <div className="flex h-10 items-center rounded-[10px] border border-borda bg-fundo-escuro">
                <button type="button" aria-label="Menos um" onClick={() => mudarProgresso(rascunho.progresso - 1)} className="h-full px-3 text-lg text-suave hover:text-neon">
                  −
                </button>
                <input
                  type="number"
                  min={0}
                  max={obra.total ?? undefined}
                  aria-label={`${unidade} vistos`}
                  value={rascunho.progresso}
                  onChange={(e) => mudarProgresso(Number(e.target.value) || 0)}
                  className="w-full min-w-0 bg-transparent text-center text-sm font-normal text-texto outline-none [appearance:textfield]"
                />
                <button type="button" aria-label="Mais um" onClick={() => mudarProgresso(rascunho.progresso + 1)} className="h-full px-3 text-lg text-suave hover:text-neon">
                  +
                </button>
              </div>
              {obra.total ? <span className="font-normal text-apagado">de {obra.total}</span> : null}
            </div>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <button
              type="button"
              onClick={salvar}
              disabled={salvando}
              className="h-11 flex-1 rounded-xl bg-neon font-extrabold text-neon-escuro transition hover:bg-neon-claro active:scale-[0.97] disabled:opacity-50"
            >
              {item ? "Salvar" : "Adicionar"}
            </button>
            {item && (
              <button type="button" onClick={remover} disabled={salvando} className="h-11 rounded-xl px-4 text-sm font-bold text-red-300 hover:bg-red-500/10">
                Remover
              </button>
            )}
          </div>
        </div>
      )}

      {salvando && <CarregandoTela texto="Salvando…" />}
      <ModalAviso aviso={aviso} aoFechar={() => setAviso(null)} />
    </div>
  );
}
