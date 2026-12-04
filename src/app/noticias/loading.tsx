import CarregandoPlaneta from "@/components/ui/CarregandoPlaneta";

// Aparece enquanto as notícias são buscadas (a primeira carga pode levar alguns segundos).
// Versão anterior (antes do carregamento animado com a logo):
// export default function Carregando() {
//   return (
//     <main className="mx-auto flex max-w-[1100px] flex-col gap-8 px-5 py-12 md:px-10">
//       <h1 className="font-display text-5xl tracking-[0.02em] md:text-6xl">Notícias</h1>
//       <p className="text-suave">Buscando as novidades…</p>
//       <ul className="flex flex-col gap-4" aria-hidden="true">
//         {Array.from({ length: 4 }).map((_, i) => (
//           <li key={i} className="h-36 animate-pulse rounded-2xl border border-borda bg-painel" />
//         ))}
//       </ul>
//     </main>
//   );
// }
export default function Carregando() {
  return (
    <main className="mx-auto flex max-w-[1100px] flex-col gap-4 px-5 py-12 md:px-10">
      <div className="barra-progresso" aria-hidden="true" />
      <h1 className="font-display text-5xl tracking-[0.02em] md:text-6xl">Notícias</h1>
      <CarregandoPlaneta texto="Buscando as novidades…" />
    </main>
  );
}
