import Link from "next/link";
import MediaCard from "@/components/cards/MediaCard";
import { GENEROS } from "@/lib/apis/anilist";
import {
  generosDoFiltro, // antes: GENEROS_FILTRO (08/12/2026: "Hentai" só para quem pode ver +18)
  ORDENS,
  TIPOS,
  urlFiltros,
  type Filtros,
  type ResultadoCatalogo,
} from "@/lib/apis/anilist-catalogo";

// Tela de catálogo usada por /explorar e /busca (filtros são links, sem JavaScript no navegador).

function Pilula({ href, ativa, children }: { href: string; ativa: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={ativa ? "page" : undefined}
      className={
        ativa
          ? "rounded-full bg-neon px-3.5 py-1.5 text-[13px] font-extrabold text-neon-escuro"
          : "rounded-full border border-borda px-3.5 py-1.5 text-[13px] font-bold text-suave hover:border-neon hover:text-neon"
      }
    >
      {children}
    </Link>
  );
}

function Grupo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-extrabold tracking-[0.12em] text-apagado">{titulo}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

type Props = {
  base: "/explorar" | "/busca" | "/em-breve";
  titulo: string;
  subtitulo?: string;
  filtros: Filtros;
  resultado: ResultadoCatalogo | null;
  verAdulto?: boolean; // 08/12/2026
};

export default function Catalogo({ base, titulo, subtitulo, filtros: f, resultado, verAdulto = false }: Props) {
  const ehBusca = base === "/busca";
  const ehEmBreve = base === "/em-breve";

  return (
    <main className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 py-12 md:px-10">
      <div>
        <h1 className="font-display text-5xl tracking-[0.02em] md:text-6xl">{titulo}</h1>
        {subtitulo && <p className="mt-2 text-suave">{subtitulo}</p>}
      </div>

      <div className="flex flex-col gap-5 rounded-2xl border border-borda bg-painel p-5">
        <Grupo titulo="FORMATO">
          {ehBusca && (
            <Pilula href={urlFiltros(base, f, { tipo: null })} ativa={f.tipo === null}>
              Todos
            </Pilula>
          )}
          {TIPOS.map((t) => (
            <Pilula key={t.valor} href={urlFiltros(base, f, { tipo: t.valor })} ativa={f.tipo === t.valor}>
              {t.rotulo}
            </Pilula>
          ))}
          {base === "/explorar" && f.tipo === "anime" && (
            <Pilula href={urlFiltros(base, f, { temporada: !f.temporada })} ativa={f.temporada}>
              Só desta temporada
            </Pilula>
          )}
        </Grupo>

        {!ehBusca && (
          <>
            {!ehEmBreve && (
            <Grupo titulo="ORDENAR POR">
              {ORDENS.map((o) => (
                <Pilula key={o.valor} href={urlFiltros(base, f, { ordem: o.valor })} ativa={f.ordem === o.valor}>
                  {o.rotulo}
                </Pilula>
              ))}
            </Grupo>
            )}
            <Grupo titulo="GÊNERO">
              <Pilula href={urlFiltros(base, f, { genero: null })} ativa={f.genero === null}>
                Todos
              </Pilula>
              {generosDoFiltro(verAdulto).map((g) => (
                <Pilula key={g} href={urlFiltros(base, f, { genero: g })} ativa={f.genero === g}>
                  {GENEROS[g]}
                </Pilula>
              ))}
            </Grupo>
          </>
        )}
      </div>

      {resultado === null ? (
        <p className="text-suave">Não foi possível falar com a AniList agora. Tente recarregar em instantes.</p>
      ) : resultado.obras.length === 0 ? (
        <p className="text-suave">Nenhuma obra encontrada com esses filtros.</p>
      ) : (
        <>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-5">
            {resultado.obras.map((m) => (
              <MediaCard key={m.id} midia={m} />
            ))}
          </div>

          <nav className="flex items-center justify-center gap-3" aria-label="Paginação">
            {f.pagina > 1 && (
              <Link
                href={urlFiltros(base, f, { pagina: f.pagina - 1 })}
                className="rounded-xl border border-borda-forte px-5 py-2.5 font-bold hover:border-neon hover:text-neon"
              >
                ← Anterior
              </Link>
            )}
            <span className="text-sm text-apagado">Página {f.pagina}</span>
            {resultado.temProxima && (
              <Link
                href={urlFiltros(base, f, { pagina: f.pagina + 1 })}
                className="rounded-xl border border-borda-forte px-5 py-2.5 font-bold hover:border-neon hover:text-neon"
              >
                Próxima →
              </Link>
            )}
          </nav>
        </>
      )}
    </main>
  );
}
