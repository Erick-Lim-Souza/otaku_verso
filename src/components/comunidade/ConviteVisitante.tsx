"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { authClient } from "@/lib/auth-client";

// Cartão para quem chega sem conta numa obra ou personagem (por exemplo, por um link compartilhado), 04/12/2026.
// Leva ao cadastro e, depois de criar a conta, volta para a mesma página. Dá para fechar (vale até fechar o navegador).
const FECHADO = "otakuverso:convite-visitante-fechado";

const nada = () => () => {};
function lerFechado() {
  try {
    return sessionStorage.getItem(FECHADO) === "1";
  } catch {
    return false;
  }
}

export default function ConviteVisitante({ texto }: { texto: string }) {
  const caminho = usePathname();
  const { data: sessao, isPending, error } = authClient.useSession();
  // Fechado antes nesta aba? (no servidor conta como fechado, para não piscar)
  const fechadoAntes = useSyncExternalStore(nada, lerFechado, () => true);
  const [fechadoAgora, setFechado] = useState(false);
  const fechado = fechadoAntes || fechadoAgora;

  if ((isPending && !error) || sessao || fechado) return null;

  function fechar() {
    setFechado(true);
    try {
      sessionStorage.setItem(FECHADO, "1");
    } catch {
      /* sem sessionStorage: só some nesta página */
    }
  }

  const voltar = encodeURIComponent(caminho);
  return (
    <div className="anim-subir-aviso border-b border-neon/40 bg-gradient-to-r from-neon/15 via-neon/5 to-transparent">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-3 px-5 py-3 md:px-10">
        <span aria-hidden="true" className="text-2xl">
          🪐
        </span>
        <p className="min-w-0 flex-1 text-sm font-bold text-texto">{texto}</p>
        <div className="flex items-center gap-2">
          <Link
            href={`/cadastro?voltar=${voltar}`}
            className="rounded-xl bg-neon px-4 py-2 text-sm font-extrabold text-neon-escuro shadow-[0_0_18px_rgba(0,255,136,0.35)] transition hover:scale-[1.03] hover:bg-neon-claro"
          >
            Criar jogador grátis
          </Link>
          <Link href={`/entrar?voltar=${voltar}`} className="rounded-xl px-3 py-2 text-sm font-bold text-suave hover:text-neon">
            Já tenho conta
          </Link>
          <button
            type="button"
            onClick={fechar}
            aria-label="Fechar convite"
            className="grid h-8 w-8 place-items-center rounded-full text-suave transition hover:text-neon"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
