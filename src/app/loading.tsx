import CarregandoPlaneta from "@/components/ui/CarregandoPlaneta";

// Aparece na troca de páginas mais lentas (obra, ranking, explorar...), no lugar da tela parada:
// a barrinha neon no topo e o planeta da logo girando.
export default function Carregando() {
  return (
    <main className="mx-auto max-w-[1440px] px-5 md:px-10">
      <div className="barra-progresso" aria-hidden="true" />
      <CarregandoPlaneta />
    </main>
  );
}
