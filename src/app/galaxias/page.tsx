import type { Metadata } from "next";
import Link from "next/link";
import { GALAXIAS } from "@/lib/galaxias";

// export const metadata: Metadata = { title: "Galáxias · OtakuVerso" }; // antes do template de título (layout.tsx)
export const metadata: Metadata = {
  title: "Galáxias",
  description: "Coleções temáticas para descobrir obras: shonen, shoujo, seinen, josei, isekai, clássicos e muito mais.",
  alternates: { canonical: "/galaxias" },
};

export default function Page() {
  return (
    <main className="mx-auto flex max-w-[1440px] flex-col gap-10 px-5 py-12 md:px-10">
      <div className="text-center">
        <h1 className="font-display text-5xl tracking-[0.02em] md:text-6xl">Explorar Galáxias</h1>
        <p className="mx-auto mt-3 max-w-3xl text-lg text-suave">
          O universo otaku organizado em coleções. Cada galáxia reúne animes, mangás e light novels com algo em comum.
        </p>
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5">
        {GALAXIAS.map((g) => (
          <Link
            key={g.id}
            href={`/galaxias/${g.id}`}
            className="group relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-borda bg-painel p-6 transition hover:-translate-y-1"
            style={{ ["--cor" as string]: g.cor }}
          >
            <span
              className="absolute inset-0 opacity-0 transition-opacity group-hover:opacity-15"
              style={{ background: `linear-gradient(135deg, transparent, ${g.cor})` }}
              aria-hidden="true"
            />
            <span className="relative h-3 w-12 rounded-full" style={{ backgroundColor: g.cor }} aria-hidden="true" />
            <h2 className="relative font-display text-[28px] leading-none tracking-[0.03em] group-hover:text-[var(--cor)]">{g.nome}</h2>
            <p className="relative text-sm leading-relaxed text-suave">{g.descricao}</p>
            <span className="relative mt-auto text-sm font-bold" style={{ color: g.cor }}>
              Explorar →
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}
