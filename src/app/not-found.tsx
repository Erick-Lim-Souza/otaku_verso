import Link from "next/link";
import FrasePerdido from "@/components/erro/FrasePerdido";
import LogoOrbita from "@/components/sobre/LogoOrbita";

// 404 (06/12/2026): o planeta com as naves e uma frase engraçada sorteada.
// Antes: "404" grande, "Página não encontrada" e "Essa página não existe ou ainda está sendo construída."
export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-[1440px] flex-col items-center px-5 py-12 text-center md:px-10 md:py-16">
      <div className="relative">
        <LogoOrbita tamanho={260} decorativa />
        <p className="pointer-events-none absolute inset-x-0 -bottom-2 font-display text-[64px] leading-none text-neon/90 drop-shadow-[0_0_18px_rgba(0,255,136,0.5)]">
          404
        </p>
      </div>
      <div className="mt-6">
        <FrasePerdido />
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex h-12 items-center rounded-xl bg-neon px-6 font-extrabold text-neon-escuro hover:bg-neon-claro"
        >
          Voltar para a base
        </Link>
        <Link
          href="/explorar"
          className="inline-flex h-12 items-center rounded-xl border border-borda-forte px-6 font-bold hover:border-neon hover:text-neon"
        >
          Explorar o multiverso
        </Link>
      </div>
    </main>
  );
}
