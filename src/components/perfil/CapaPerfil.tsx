import { capaPorId } from "@/lib/capas";

// Fundo do cartão do jogador (08/12/2026): a capa escolhida mais duas camadas de degradê escuro
// por cima, para o nick, o nível e a barra de XP continuarem fáceis de ler.
// Sem capa, mostra o brilho verde de antes.
export default function CapaPerfil({ capa, posicao = "center" }: { capa: string | null; posicao?: string }) {
  const c = capaPorId(capa);
  if (!c) {
    return <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-neon/10 blur-[90px]" />;
  }
  return (
    <div aria-hidden="true" className="absolute inset-0">
      {c.imagem ? (
        <div className="absolute inset-0 bg-cover opacity-45" style={{ backgroundImage: `url(${c.imagem})`, backgroundPosition: posicao }} />
      ) : (
        <div className="absolute inset-0 opacity-80" style={c.estilo} />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-painel via-painel/85 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-painel via-transparent to-black/30" />
    </div>
  );
}
