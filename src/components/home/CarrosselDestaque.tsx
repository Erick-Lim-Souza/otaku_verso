"use client";

import { useEffect, useState } from "react";
// import Image from "next/image"; // antes de 05/12/2026
import Image from "@/components/ui/Imagem"; // com plano B quando a imagem falha
import Link from "next/link";

// Carrossel do topo da home (03/12/2026): 5 obras em alta (3 animes, 1 mangá, 1 light novel).
// Os textos chegam prontos do servidor (src/app/page.tsx); aqui só fica a troca de slides.
// Passa sozinho a cada 6 s, para com o mouse em cima ou com o foco do teclado dentro,
// e não passa sozinho para quem pediu "menos movimento" no sistema.

export type SlideDestaque = {
  id: number;
  href: string;
  titulo: string;
  banner: string | null;
  capa: string;
  nota: string | null;
  rotulo: string;
  detalhes: string;
  sinopse: string;
};

const INTERVALO_MS = 6000;

export default function CarrosselDestaque({ slides }: { slides: SlideDestaque[] }) {
  const [atual, setAtual] = useState(0);
  const [pausado, setPausado] = useState(false);
  const total = slides.length;

  useEffect(() => {
    if (pausado || total < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setAtual((i) => (i + 1) % total), INTERVALO_MS);
    return () => clearTimeout(t);
  }, [atual, pausado, total]);

  if (total === 0) return null;
  const ir = (i: number) => setAtual((i + total) % total);

  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Obras em destaque"
      className="relative overflow-hidden border-b border-borda bg-[#0F2219]"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
    >
      {/* Todos os slides ocupam a mesma célula da grade; a altura é a do maior. */}
      <div className="grid">
        {slides.map((s, i) => {
          const ativo = i === atual;
          return (
            <div
              key={s.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} de ${total}: ${s.titulo}`}
              aria-hidden={!ativo}
              inert={!ativo}
              className={`relative flex min-h-[520px] items-center transition-opacity duration-700 [grid-area:1/1] ${
                ativo ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              {s.banner && (
                // antes: className="object-cover opacity-30" (agora com zoom lento no slide ativo)
                <Image src={s.banner} alt="" fill priority={i === 0} sizes="100vw" className={`object-cover opacity-30 ${ativo ? "anim-kenburns" : ""}`} />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-fundo via-fundo/85 to-transparent" aria-hidden="true" />

              <div className="relative mx-auto flex w-full max-w-[1440px] items-center gap-10 px-5 pt-12 pb-20 md:px-10">
                <div className="flex max-w-[620px] flex-col gap-[18px]">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-neon px-2.5 py-1 text-xs font-extrabold text-neon-escuro">EM ALTA</span>
                    {s.nota && <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold">★ {s.nota}</span>}
                    <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold">{s.rotulo}</span>
                  </div>
                  {/* Só o primeiro slide é o título principal da página (h1). */}
                  {i === 0 ? (
                    <h1 className="font-display text-5xl leading-[0.95] tracking-[0.02em] md:text-[76px]">{s.titulo}</h1>
                  ) : (
                    <h2 className="font-display text-5xl leading-[0.95] tracking-[0.02em] md:text-[76px]">{s.titulo}</h2>
                  )}
                  {s.detalhes && <p className="text-sm text-suave">{s.detalhes}</p>}
                  <p className="text-base leading-relaxed text-texto-2">{s.sinopse}</p>
                  <Link
                    href={s.href}
                    className="mt-1.5 inline-flex h-12 w-fit items-center rounded-xl bg-neon px-[22px] text-[15px] font-extrabold text-neon-escuro shadow-[0_0_24px_rgba(0,255,136,0.35)] transition hover:scale-[1.03] hover:bg-neon-claro active:scale-[0.97]"
                  >
                    Ver detalhes
                  </Link>
                </div>

                <div className="relative ml-auto hidden aspect-[2/3] w-[300px] shrink-0 overflow-hidden rounded-2xl border border-[#23573E] lg:block">
                  <Image src={s.capa} alt={`Capa de ${s.titulo}`} fill sizes="300px" className="object-cover" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {total > 1 && (
        <div className="absolute inset-x-0 bottom-6">
          <div className="mx-auto flex max-w-[1440px] items-center gap-4 px-5 md:px-10">
            <div className="flex gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => ir(i)}
                  aria-label={`Ir para ${s.titulo}`}
                  aria-current={i === atual}
                  className={`h-2.5 rounded-full transition-all ${i === atual ? "w-8 bg-neon" : "w-2.5 bg-white/30 hover:bg-white/60"}`}
                />
              ))}
            </div>
            <div className="ml-auto flex gap-2">
              <button
                type="button"
                onClick={() => ir(atual - 1)}
                aria-label="Destaque anterior"
                className="grid h-10 w-10 place-items-center rounded-full border border-borda-forte bg-fundo/60 text-lg text-texto hover:border-neon hover:text-neon"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => ir(atual + 1)}
                aria-label="Próximo destaque"
                className="grid h-10 w-10 place-items-center rounded-full border border-borda-forte bg-fundo/60 text-lg text-texto hover:border-neon hover:text-neon"
              >
                ›
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
