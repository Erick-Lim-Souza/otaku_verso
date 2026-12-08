"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
// import { useRouter } from "next/navigation";
import { usePathname, useRouter } from "next/navigation";
import { meusPedidosDeAmizade } from "@/app/acoes/amizade";
import { souModerador } from "@/app/acoes/comentarios"; // link "Moderação" (08/12/2026)
import { authClient } from "@/lib/auth-client";
// import { emblemaDaClasse } from "@/lib/jogador"; // antes da foto de perfil
import Avatar from "@/components/conta/Avatar";
import SinoNotificacoes from "./SinoNotificacoes"; // 08/12/2026
// import { SAIU_DA_CONTA } from "@/lib/janelas";
import { CONQUISTAS_PENDENTES, PEDIDOS_DE_AMIZADE, SAIU_DA_CONTA, ultimoPendentes } from "@/lib/janelas";

// Canto do cabeçalho: "Entrar" para visitantes; avatar com menu para quem está logado.
// Roda no navegador para o cabeçalho não deixar todas as páginas dinâmicas.
export default function MenuUsuario() {
  const router = useRouter();
  const { data: sessao, isPending, error } = authClient.useSession();
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  // Selo de conquistas com XP para receber (04/12/2026); quem conta é o AvisoConquistas
  const [pendentes, setPendentes] = useState(ultimoPendentes);

  useEffect(() => {
    const aoAvisar = (e: Event) => setPendentes((e as CustomEvent<number>).detail ?? 0);
    window.addEventListener(CONQUISTAS_PENDENTES, aoAvisar);
    return () => window.removeEventListener(CONQUISTAS_PENDENTES, aoAvisar);
  }, []);

  // Pedidos de amizade esperando resposta (04/12/2026): confere ao entrar, ao mudar de página e quando o Perfil avisa
  const caminho = usePathname();
  const userId = sessao?.user.id;
  const [pedidos, setPedidos] = useState(0);
  useEffect(() => {
    if (!userId) return;
    let vivo = true;
    const conferir = () =>
      meusPedidosDeAmizade()
        .then((n) => vivo && setPedidos(n))
        .catch(() => {});
    conferir();
    window.addEventListener(PEDIDOS_DE_AMIZADE, conferir);
    return () => {
      vivo = false;
      window.removeEventListener(PEDIDOS_DE_AMIZADE, conferir);
    };
  }, [userId, caminho]);
  const selo = pendentes + (userId ? pedidos : 0);

  // Link "Moderação" no menu (08/12/2026): o servidor diz se a conta modera (o e-mail não vem para cá)
  const [moderador, setModerador] = useState(false);
  useEffect(() => {
    if (!userId) return;
    let vivo = true;
    souModerador()
      .then((m) => vivo && setModerador(m))
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, [userId]);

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

  // antes: <div ref={caixa} className={`${classeBase} relative`}> (sem o sino)
  // 08/12/2026: sino de notificações ao lado do avatar
  return (
    <div className={`${classeBase} flex items-center gap-2`}>
      <SinoNotificacoes userId={u.id} />
      <div ref={caixa} className="relative">
        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          aria-expanded={aberto}
          aria-haspopup="menu"
          aria-label={`Menu da conta de ${u.name}${selo > 0 ? ` (${selo} novidades: conquistas com XP ou pedidos de amizade)` : ""}`}
          // antes: "... py-1 pl-1 pr-3 ..."; "relative" desde 04/12/2026 por causa do selo
          className="relative flex items-center gap-2 rounded-full border border-borda py-1 pl-1 pr-1 text-[13px] font-bold transition hover:border-neon sm:pr-3"
        >
          {selo > 0 && (
            <span
              aria-hidden="true"
              className="absolute -left-1 -top-1 z-10 grid h-5 min-w-5 place-items-center rounded-full bg-neon px-1 text-[11px] font-extrabold leading-none text-neon-escuro shadow-[0_0_10px_rgba(0,255,136,0.7)]"
            >
              {selo > 99 ? "99+" : selo}
            </span>
          )}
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
              // antes (08/12/2026): sem a Moderação; só aparece para quem modera
              ...(moderador && userId ? [{ href: "/moderacao", rotulo: "🛡️ Moderação" }] : []),
            ].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                role="menuitem"
                onClick={() => setAberto(false)}
                // antes: "block px-4 ..." (flex desde 04/12/2026, para o selo de XP)
                className="flex items-center justify-between gap-2 px-4 py-2.5 text-sm text-texto hover:bg-white/5 hover:text-neon"
              >
                {l.rotulo}
                {l.href === "/conquistas" && pendentes > 0 && (
                  <span className="rounded-full bg-neon px-2 py-0.5 text-[11px] font-extrabold text-neon-escuro">+XP · {pendentes}</span>
                )}
                {l.href === "/perfil" && pedidos > 0 && (
                  <span className="rounded-full bg-neon px-2 py-0.5 text-[11px] font-extrabold text-neon-escuro">
                    {pedidos} {pedidos === 1 ? "pedido" : "pedidos"}
                  </span>
                )}
              </Link>
            ))}
            <button type="button" role="menuitem" onClick={sair} className="block w-full border-t border-borda px-4 py-2.5 text-left text-sm text-suave hover:bg-white/5 hover:text-neon">
              Sair
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
