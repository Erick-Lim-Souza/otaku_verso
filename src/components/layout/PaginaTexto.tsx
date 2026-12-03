// Moldura das páginas institucionais (Sobre, Termos, Privacidade).

export default function PaginaTexto({
  titulo,
  atualizado,
  children,
}: {
  titulo: string;
  atualizado: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto max-w-[820px] px-5 py-12 md:px-10">
      <h1 className="font-display text-5xl tracking-[0.02em] md:text-6xl">{titulo}</h1>
      <p className="mt-2 text-sm text-apagado">Última atualização: {atualizado}</p>
      <div className="mt-8 flex flex-col gap-5 text-base leading-[1.75] text-texto-2 [&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:tracking-[0.03em] [&_h2]:text-texto [&_li]:ml-5 [&_li]:list-disc [&_a]:font-bold [&_a]:text-neon">
        {children}
      </div>
    </main>
  );
}
