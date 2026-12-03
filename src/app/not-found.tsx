import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-[1440px] px-5 py-24 text-center md:px-10">
      <p className="font-display text-[120px] leading-none text-neon">404</p>
      <h1 className="mt-2 font-display text-4xl">Página não encontrada</h1>
      <p className="mt-3 text-suave">Essa página não existe ou ainda está sendo construída.</p>
      <Link
        href="/"
        className="mt-8 inline-flex h-12 items-center rounded-xl bg-neon px-6 font-extrabold text-neon-escuro hover:bg-neon-claro"
      >
        Voltar para o início
      </Link>
    </main>
  );
}
