import Link from "next/link";

// 08/12/2026: aparece no lugar da página de uma obra +18 para quem não pode ver
// (visitante, menor de idade ou quem não ligou a opção). Sem capa, sinopse ou título.
export default function BloqueioAdulto({ logado, voltar }: { logado: boolean; voltar: string }) {
  return (
    <main className="mx-auto flex max-w-[640px] flex-col items-center gap-5 px-5 py-24 text-center md:px-10">
      <div
        aria-hidden
        className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-neon font-display text-3xl text-neon"
      >
        +18
      </div>
      <h1 className="font-display text-5xl leading-none tracking-[0.02em]">Conteúdo +18</h1>
      <p className="text-suave">
        Esta obra tem conteúdo adulto e fica escondida por padrão. Para vê-la, é preciso ter 18 anos ou mais e ligar{" "}
        <strong className="text-texto">Mostrar obras com conteúdo +18</strong> nas Configurações.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        {logado ? (
          <Link
            href="/configuracoes?aba=conteudo"
            className="rounded-xl bg-neon px-5 py-3 font-extrabold text-neon-escuro transition active:scale-95"
          >
            Abrir Configurações
          </Link>
        ) : (
          <Link
            href={`/entrar?voltar=${encodeURIComponent(voltar)}`}
            className="rounded-xl bg-neon px-5 py-3 font-extrabold text-neon-escuro transition active:scale-95"
          >
            Entrar
          </Link>
        )}
        <Link href="/" className="rounded-xl border border-borda px-5 py-3 font-bold text-suave hover:border-neon hover:text-neon">
          Voltar ao início
        </Link>
      </div>
    </main>
  );
}
