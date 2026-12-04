"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { authClient } from "@/lib/auth-client";

// Barra fixa embaixo, só no celular (04/12/2026), para o site se comportar como app.
// No computador (md para cima) fica escondida e vale o cabeçalho de sempre.

const icones = {
  inicio: <path d="M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10" />,
  explorar: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </>
  ),
  buscar: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </>
  ),
  lista: <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  perfil: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </>
  ),
};

export default function BarraInferior() {
  const pathname = usePathname();
  const { data: sessao } = authClient.useSession();

  const itens = [
    { href: "/", rotulo: "Início", icone: icones.inicio, ativo: pathname === "/" },
    {
      href: "/explorar",
      rotulo: "Explorar",
      icone: icones.explorar,
      ativo: ["/explorar", "/anime/", "/manga/", "/novel/", "/ranking", "/galaxias", "/em-breve", "/personagens", "/noticias"].some((p) =>
        pathname.startsWith(p),
      ),
    },
    { href: "/busca", rotulo: "Buscar", icone: icones.buscar, ativo: pathname.startsWith("/busca") },
    {
      href: sessao ? "/minha-lista" : "/entrar?voltar=/minha-lista",
      rotulo: "Minha Lista",
      icone: icones.lista,
      ativo: pathname.startsWith("/minha-lista"),
    },
    {
      href: sessao ? "/perfil" : "/entrar",
      rotulo: sessao ? "Perfil" : "Entrar",
      icone: icones.perfil,
      ativo: ["/perfil", "/configuracoes", "/conquistas", "/entrar", "/cadastro", "/esqueci-senha", "/redefinir-senha"].some((p) => pathname.startsWith(p)),
    },
  ];

  return (
    <nav
      aria-label="Atalhos"
      className="barra-inferior fixed inset-x-0 bottom-0 z-30 border-t border-borda bg-fundo/95 backdrop-blur md:hidden"
    >
      <ul className="mx-auto grid max-w-[560px] grid-cols-5">
        {itens.map((i) => (
          <li key={i.rotulo}>
            <Link
              href={i.href}
              aria-current={i.ativo ? "page" : undefined}
              className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold transition active:scale-95 ${
                i.ativo ? "text-neon" : "text-suave"
              }`}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {i.icone}
              </svg>
              {i.rotulo}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
