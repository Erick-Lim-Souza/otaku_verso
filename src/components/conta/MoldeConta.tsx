// import { Planeta } from "@/components/layout/Logo"; // antes de 06/12/2026
import LogoOrbita from "@/components/sobre/LogoOrbita";

// Moldura das telas Entrar e Criar conta: cartão central com o planeta da logo.
export default function MoldeConta({
  titulo,
  subtitulo,
  children,
}: {
  titulo: string;
  subtitulo: string;
  children: React.ReactNode;
}) {
  return (
    <main className="relative flex min-h-[calc(100vh-120px)] items-center justify-center overflow-hidden px-5 py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-neon/10 blur-[120px]"
      />
      <div className="relative w-full max-w-[520px] rounded-[20px] border border-borda bg-painel p-7 shadow-[0_20px_60px_rgba(0,0,0,0.45)] md:p-9">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          {/* antes de 06/12/2026: <Planeta tamanho={56} fundo="#111A15" /> */}
          <div className="-my-5">
            <LogoOrbita tamanho={150} fundo="#111A15" decorativa />
          </div>
          <h1 className="font-display text-[40px] leading-none tracking-[0.04em]">{titulo}</h1>
          <p className="text-sm text-suave">{subtitulo}</p>
        </div>
        {children}
      </div>
    </main>
  );
}
