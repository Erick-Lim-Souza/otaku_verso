"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
// import { emblemaDaClasse } from "@/lib/jogador"; // antes da foto de perfil
import Avatar from "@/components/conta/Avatar";
import { SAIU_DA_CONTA } from "@/lib/janelas";

// Canto do cabeçalho: "Entrar" para visitantes; avatar com menu para quem está logado.
// Roda no navegador para o cabeçalho não deixar todas as páginas dinâmicas.
export default function MenuUsuario() {
  const router = useRouter();
  const { data: sessao, isPending, error } = authClient.useSession();
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => {
      if (caixa.current && !caixa.current.contains(e.target as Node)) setAberto(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberto]);

  // antes: "ml-auto shrink-0 sm:ml-0" (agora a busca do topo só aparece de md para cima)
  const classeBase = "ml-auto shrink-0 md:ml-0";

  // Com erro (ex.: banco ainda não configurado) mostra "Entrar" em vez de ficar carregando.
  if (isPending && !error) return <span className={`${classeBase} h-9 w-[76px] rounded-full border border-borda`} aria-hidden="true" />;

  if (!sessao) {
    return (
      <Link
        href="/entrar"
        className={`${classeBase} rounded-full border border-borda px-4 py-2 text-[13px] font-bold text-texto transition hover:border-neon hover:text-neon`}
      >
        Entrar
      </Link>
    );
  }

  const u = sessao.user;
  async function sair() {
    setAberto(false);
    const nick = u.name; // guardado antes de sair, para a janela "Volte logo" (04/12/2026)
    await authClient.signOut();
    window.dispatchEvent(new CustomEvent(SAIU_DA_CONTA, { detail: nick }));
    router.push("/");
    router.refresh();
  }

  return (
    <div ref={caixa} className={`${classeBase} relative`}>
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-expanded={aberto}
        aria-haspopup="menu"
        aria-label={`Menu da conta de ${u.name}`}
        // antes: "... py-1 pl-1 pr-3 ..."
        className="flex items-center gap-2 rounded-full border border-borda py-1 pl-1 pr-1 text-[13px] font-bold transition hover:border-neon sm:pr-3"
      >
        {/* Antes: <span ...>{emblemaDaClasse(u.classe)}</span> */}
        {/* <Avatar foto={u.image} classe={u.classe} tamanho={28} /> antes das molduras */}
        <Avatar foto={u.image} classe={u.classe} tamanho={30} moldura={u.moldura ?? null} simples />
        {/* antes: className="max-w-[110px] truncate" — no celular só o avatar, para caber o botão ☰ */}
        <span className="hidden max-w-[110px] truncate sm:inline">{u.name}</span>
      </button>
      {aberto && (
        <div role="menu" className="absolute right-0 top-[calc(100%+8px)] z-30 w-52 overflow-hidden rounded-xl border border-borda bg-painel py-1 shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
          {[
            { href: "/perfil", rotulo: "Meu perfil" },
            { href: "/minha-lista", rotulo: "Minha Lista" },
            { href: "/conquistas", rotulo: "Conquistas" }, // 04/12/2026
            { href: "/configuracoes", rotulo: "Configurações" },
          ].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              role="menuitem"
              onClick={() => setAberto(false)}
              className="block px-4 py-2.5 text-sm text-texto hover:bg-white/5 hover:text-neon"
            >
              {l.rotulo}
            </Link>
          ))}
          <button type="button" role="menuitem" onClick={sair} className="block w-full border-t border-borda px-4 py-2.5 text-left text-sm text-suave hover:bg-white/5 hover:text-neon">
            Sair
          </button>
        </div>
      )}
    </div>
  );
}
