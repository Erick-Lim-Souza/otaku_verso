"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { escolherCapa, salvarConquistasFixadas, salvarTopObras } from "@/app/acoes/vitrine";
import Medalha from "@/components/conquistas/Medalha";
import { estiloBotao, estiloBotaoSecundario, estiloCampo } from "@/components/conta/ui";
import { CAPAS } from "@/lib/capas";
import { NOMES_NIVEL, type IconeConquista, type NivelMedalha } from "@/lib/medalhas";
import { MAX_VITRINE, ROTULO_TIPO } from "@/lib/vitrine";

// Configurações > Vitrine (08/12/2026): capa do perfil, Top 5 obras e conquistas fixadas.
// Tudo aparece no /perfil e no perfil público (/jogador/[id]).

export type OpcaoObra = { mediaId: number; tipo: string; titulo: string; capa: string };
export type OpcaoConquista = { id: string; nome: string; icone: IconeConquista; nivel: NivelMedalha };

type Props = {
  bancoPronto: boolean;
  capa: string | null;
  obras: number[]; // mediaIds do Top 5, na ordem
  opcoesObras: OpcaoObra[];
  fixadas: string[];
  opcoesConquistas: OpcaoConquista[];
};

const estiloSecao = "rounded-2xl border border-borda bg-painel p-6 md:p-7";
const estiloTitulo = "font-display text-[28px] leading-none tracking-[0.04em]";

export default function SecaoVitrine(props: Props) {
  return (
    <>
      <EscolhaCapa inicial={props.capa} bancoPronto={props.bancoPronto} />
      <EscolhaObras inicial={props.obras} opcoes={props.opcoesObras} bancoPronto={props.bancoPronto} />
      <EscolhaConquistas inicial={props.fixadas} opcoes={props.opcoesConquistas} bancoPronto={props.bancoPronto} />
    </>
  );
}

/** Salva com uma ação do servidor, mostra o erro ou "Salvo!" e atualiza a página. */
function useSalvar() {
  const router = useRouter();
  const [salvando, iniciar] = useTransition();
  const [msg, setMsg] = useState<{ tipo: "erro" | "ok"; texto: string } | null>(null);
  function salvar(acao: () => Promise<{ ok: boolean; erro?: string }>, aoFalhar?: () => void) {
    setMsg(null);
    iniciar(async () => {
      const r = await acao().catch(() => ({ ok: false, erro: "Não deu certo agora. Tente de novo." }));
      if (!r.ok) {
        aoFalhar?.();
        setMsg({ tipo: "erro", texto: r.erro ?? "Não deu certo agora." });
        return;
      }
      setMsg({ tipo: "ok", texto: "Salvo! Já aparece no seu perfil." });
      router.refresh();
    });
  }
  const aviso = msg && <p className={`mt-3 text-sm ${msg.tipo === "erro" ? "text-red-300" : "text-neon"}`}>{msg.texto}</p>;
  return { salvar, salvando, aviso };
}

function EscolhaCapa({ inicial, bancoPronto }: { inicial: string | null; bancoPronto: boolean }) {
  const [atual, setAtual] = useState(inicial);
  const { salvar, salvando, aviso } = useSalvar();

  function escolher(id: string | null) {
    const anterior = atual;
    setAtual(id);
    salvar(() => escolherCapa(id), () => setAtual(anterior));
  }

  const opcoes: { id: string | null; nome: string; estilo?: React.CSSProperties; imagem?: string }[] = [{ id: null, nome: "Sem capa" }, ...CAPAS];

  return (
    <section id="capa" className={`scroll-mt-24 ${estiloSecao}`}>
      <h2 className={estiloTitulo}>Capa do perfil</h2>
      <p className="mt-2 text-sm text-suave">O fundo do seu cartão de jogador. Nick, nível e XP continuam fáceis de ler por cima.</p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {opcoes.map((c) => {
          const ativa = c.id === atual;
          return (
            <button
              key={c.id ?? "nenhuma"}
              type="button"
              disabled={!bancoPronto || salvando}
              aria-pressed={ativa}
              onClick={() => escolher(c.id)}
              className={`group relative aspect-[16/6] overflow-hidden rounded-xl border-2 text-left transition disabled:opacity-60 ${
                ativa ? "border-neon shadow-[0_0_16px_rgba(0,255,136,0.35)]" : "border-borda hover:border-neon/60"
              }`}
            >
              {c.imagem ? (
                <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${c.imagem})` }} />
              ) : (
                <span className="absolute inset-0 bg-painel" style={c.estilo} />
              )}
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-2.5 pb-1.5 pt-4 text-xs font-bold text-texto">
                {ativa ? "✓ " : ""}
                {c.nome}
              </span>
            </button>
          );
        })}
      </div>
      {aviso}
    </section>
  );
}

function EscolhaObras({ inicial, opcoes, bancoPronto }: { inicial: number[]; opcoes: OpcaoObra[]; bancoPronto: boolean }) {
  const [ids, setIds] = useState<number[]>(inicial);
  const [busca, setBusca] = useState("");
  const { salvar, salvando, aviso } = useSalvar();
  const porId = useMemo(() => new Map(opcoes.map((o) => [o.mediaId, o])), [opcoes]);
  const mudou = ids.join(",") !== inicial.join(",");
  const cheio = ids.length >= MAX_VITRINE;

  const filtradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return (q ? opcoes.filter((o) => o.titulo.toLowerCase().includes(q)) : opcoes).slice(0, 60);
  }, [busca, opcoes]);

  function subir(i: number) {
    if (i === 0) return;
    const novo = [...ids];
    [novo[i - 1], novo[i]] = [novo[i], novo[i - 1]];
    setIds(novo);
  }

  return (
    <section id="top-obras" className={`scroll-mt-24 ${estiloSecao}`}>
      <h2 className={estiloTitulo}>Top 5 obras</h2>
      <p className="mt-2 text-sm text-suave">Animes, mangás e light novels da sua Minha Lista que mais representam o seu gosto.</p>

      <ol className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {Array.from({ length: MAX_VITRINE }, (_, i) => {
          const o = porId.get(ids[i]);
          return (
            <li key={i} className="relative flex aspect-[2/3] flex-col overflow-hidden rounded-xl border border-borda bg-black/30">
              {o ? (
                <>
                  {o.capa && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={o.capa} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  )}
                  <span className="absolute left-1.5 top-1.5 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-extrabold text-texto">
                    {ROTULO_TIPO[o.tipo] ?? o.tipo}
                  </span>
                  <span className="absolute right-1.5 top-1.5 font-display text-2xl leading-none text-neon drop-shadow-[0_0_6px_rgba(0,255,136,0.8)]">#{i + 1}</span>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-2 pt-6">
                    <p className="line-clamp-2 text-xs font-bold">{o.titulo}</p>
                    <div className="mt-1.5 flex gap-1.5">
                      <button
                        type="button"
                        disabled={i === 0}
                        onClick={() => subir(i)}
                        aria-label={`Subir ${o.titulo} para #${i}`}
                        className="rounded-md bg-black/70 px-2 py-0.5 text-xs font-bold text-texto hover:text-neon disabled:opacity-40"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => setIds(ids.filter((x) => x !== o.mediaId))}
                        aria-label={`Tirar ${o.titulo} do Top 5`}
                        className="rounded-md bg-black/70 px-2 py-0.5 text-xs font-bold text-texto hover:text-red-300"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <span className="m-auto font-display text-3xl text-apagado/50">#{i + 1}</span>
              )}
            </li>
          );
        })}
      </ol>

      {opcoes.length === 0 ? (
        <p className="mt-4 text-sm text-suave">Sua Minha Lista está vazia. Adicione obras nela para montar o seu Top 5.</p>
      ) : (
        <>
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar na sua Minha Lista…"
            aria-label="Buscar obra na sua Minha Lista"
            className={`mt-4 ${estiloCampo}`}
          />
          <ul className="mt-3 flex max-h-72 flex-col gap-1.5 overflow-y-auto pr-1">
            {filtradas.map((o) => {
              const escolhida = ids.includes(o.mediaId);
              return (
                <li key={o.mediaId}>
                  <button
                    type="button"
                    disabled={escolhida || cheio}
                    onClick={() => setIds([...ids, o.mediaId])}
                    className="flex w-full items-center gap-3 rounded-lg border border-borda p-1.5 text-left text-sm transition hover:border-neon/60 disabled:opacity-50 disabled:hover:border-borda"
                  >
                    {o.capa ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={o.capa} alt="" loading="lazy" className="h-12 w-8 shrink-0 rounded object-cover" />
                    ) : (
                      <span className="h-12 w-8 shrink-0 rounded bg-black/40" />
                    )}
                    <span className="min-w-0 flex-1 truncate font-bold">{o.titulo}</span>
                    <span className="shrink-0 text-[10px] font-extrabold text-apagado">{ROTULO_TIPO[o.tipo] ?? o.tipo}</span>
                    <span className="shrink-0 px-2 text-xs font-bold text-neon">{escolhida ? "✓" : "+"}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {cheio && <p className="mt-2 text-xs text-apagado">Top 5 completo. Tire uma obra (✕) para trocar.</p>}
        </>
      )}

      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" disabled={!bancoPronto || !mudou || salvando} onClick={() => salvar(() => salvarTopObras(ids))} className={estiloBotao}>
          {salvando ? "Salvando…" : "Salvar Top 5"}
        </button>
        {mudou && (
          <button type="button" disabled={salvando} onClick={() => setIds(inicial)} className={estiloBotaoSecundario}>
            Desfazer mudanças
          </button>
        )}
      </div>
      {aviso}
    </section>
  );
}

function EscolhaConquistas({ inicial, opcoes, bancoPronto }: { inicial: string[]; opcoes: OpcaoConquista[]; bancoPronto: boolean }) {
  const [ids, setIds] = useState<string[]>(inicial);
  const { salvar, salvando, aviso } = useSalvar();
  const mudou = ids.join(",") !== inicial.join(",");

  function alternar(id: string) {
    if (ids.includes(id)) setIds(ids.filter((x) => x !== id));
    else if (ids.length < MAX_VITRINE) setIds([...ids, id]);
  }

  return (
    <section id="conquistas-fixadas" className={`scroll-mt-24 ${estiloSecao}`}>
      <h2 className={estiloTitulo}>Conquistas em destaque</h2>
      <p className="mt-2 text-sm text-suave">
        Fixe até {MAX_VITRINE} conquistas, na ordem em que tocar. Sem nenhuma fixada, aparecem as que valem mais XP.
      </p>
      {opcoes.length === 0 ? (
        <p className="mt-4 text-sm text-suave">Você ainda não liberou nenhuma conquista.</p>
      ) : (
        <ul className="mt-4 grid max-h-[420px] grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-5 lg:grid-cols-6">
          {opcoes.map((c) => {
            const ordem = ids.indexOf(c.id);
            const fixada = ordem >= 0;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  aria-pressed={fixada}
                  disabled={!fixada && ids.length >= MAX_VITRINE}
                  onClick={() => alternar(c.id)}
                  className={`relative flex w-full flex-col items-center rounded-xl border p-2 text-center transition disabled:opacity-40 ${
                    fixada ? "border-neon bg-neon/10" : "border-borda hover:border-neon/60"
                  }`}
                >
                  {fixada && (
                    <span className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-neon text-[11px] font-extrabold text-neon-escuro">
                      {ordem + 1}
                    </span>
                  )}
                  <Medalha icone={c.icone} nivel={c.nivel} tamanho={44} enfeites={false} />
                  <span className="mt-1.5 line-clamp-1 text-[11px] font-bold">{c.nome}</span>
                  <span className="text-[10px] text-apagado">{NOMES_NIVEL[c.nivel]}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={!bancoPronto || !mudou || salvando}
          onClick={() => salvar(() => salvarConquistasFixadas(ids))}
          className={estiloBotao}
        >
          {salvando ? "Salvando…" : "Salvar destaques"}
        </button>
        {mudou && (
          <button type="button" disabled={salvando} onClick={() => setIds(inicial)} className={estiloBotaoSecundario}>
            Desfazer mudanças
          </button>
        )}
      </div>
      {aviso}
    </section>
  );
}
