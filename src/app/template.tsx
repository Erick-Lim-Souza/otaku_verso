// Envolve cada página e é recriado a cada navegação: dá o "fade" curto de entrada da página nova.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="anim-pagina">{children}</div>;
}
