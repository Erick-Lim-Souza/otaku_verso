"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { desfazerAmizade, responderPedido } from "@/app/acoes/amizade";
import Avatar from "@/components/conta/Avatar";
import ModalAviso, { type Aviso } from "@/components/ui/ModalAviso";
import type { JogadorResumo } from "@/lib/amizade-servidor";
import SeloModerador from "./SeloModerador"; // 08/12/2026
import { nivelDoXp } from "@/lib/jogador";
import { conferirConquistas, PEDIDOS_DE_AMIZADE } from "@/lib/janelas";

// Amigos no Perfil (04/12/2026): pedidos que chegaram (Aceitar / Recusar) e a lista de amigos (Desfazer).
// 08/12/2026: xp (opcional) mostra o nível de cada amigo; o "Desfazer" virou um ícone discreto (com a mesma confirmação).
// antes: export default function PainelAmigos({ pedidos, amigos }: { pedidos: { id: string; de: JogadorResumo }[]; amigos: JogadorResumo[] }) {
export default function PainelAmigos({
  pedidos,
  amigos,
  xp = {},
}: {
  pedidos: { id: string; de: JogadorResumo }[];
  amigos: JogadorResumo[];
  xp?: Record<string, number>;
}) {
  const router = useRouter();
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [ocupado, iniciar] = useTransition();

  function rodar(acao: () => Promise<{ ok: boolean; erro?: string }>) {
    iniciar(async () => {
      const r = await acao().catch(() => ({ ok: false, erro: "Não deu certo agora. Tente de novo." }));
      if (!r.ok) return setAviso({ tipo: "erro", titulo: "Não deu certo", mensagem: r.erro });
      router.refresh();
      conferirConquistas();
      window.dispatchEvent(new Event(PEDIDOS_DE_AMIZADE)); // o selo do menu confere de novo
    });
  }

  return (
    <section id="amigos" className="scroll-mt-24 rounded-2xl border border-borda bg-painel p-6">
      <ModalAviso aviso={aviso} aoFechar={() => setAviso(null)} />
      {pedidos.length > 0 && (
        <div className="mb-6">
          <p className="mb-3 font-display text-3xl tracking-[0.04em] text-neon">
            Pedidos de amizade <span className="text-xl">{pedidos.length}</span>
          </p>
          <ul className="flex flex-col gap-2">
            {pedidos.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-neon/40 bg-neon/5 p-3">
                <Link href={`/jogador/${p.de.id}`} className="flex min-w-0 flex-1 items-center gap-3 hover:text-neon">
                  <Avatar foto={p.de.image} classe={p.de.classe} tamanho={40} moldura={p.de.moldura} simples />
                  <span className="truncate font-bold">{p.de.name}</span>
                </Link>
                <button
                  type="button"
                  disabled={ocupado}
                  onClick={() => rodar(() => responderPedido(p.id, true))}
                  className="rounded-lg bg-neon px-4 py-2 text-sm font-extrabold text-neon-escuro transition hover:bg-neon-claro disabled:opacity-60"
                >
                  Aceitar
                </button>
                <button
                  type="button"
                  disabled={ocupado}
                  onClick={() => rodar(() => responderPedido(p.id, false))}
                  className="rounded-lg border border-borda-forte px-4 py-2 text-sm font-bold text-texto transition hover:border-neon hover:text-neon disabled:opacity-60"
                >
                  Recusar
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* antes: só o título "Amigos"; desde 04/12/2026 com o botão para a busca da Comunidade */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="font-display text-3xl tracking-[0.04em]">
          Amigos <span className="text-xl text-apagado">{amigos.length}</span>
        </p>
        <Link
          href="/comunidade#buscar"
          className="rounded-xl border border-borda-forte px-4 py-2 text-sm font-bold text-texto transition hover:border-neon hover:text-neon"
        >
          🔎 Encontrar jogadores
        </Link>
      </div>
      {amigos.length > 0 ? (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {amigos.map((a) => (
            <li key={a.id} className="flex items-center gap-3 rounded-xl border border-borda p-3">
              <Link href={`/jogador/${a.id}`} className="flex min-w-0 flex-1 items-center gap-3 hover:text-neon">
                <Avatar foto={a.image} classe={a.classe} tamanho={40} moldura={a.moldura} simples />
                {/* antes: <span className="truncate font-bold">{a.name}</span> */}
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-bold transition">{a.name}</span>
                  {a.moderador && (
                    <span className="mt-0.5">
                      <SeloModerador />
                    </span>
                  )}
                  {xp[a.id] !== undefined && <span className="text-xs font-bold text-neon/80">Nível {nivelDoXp(xp[a.id]).nivel}</span>}
                </span>
              </Link>
              <button
                type="button"
                disabled={ocupado}
                aria-label={`Desfazer amizade com ${a.name}`}
                title="Remover amigo"
                onClick={() =>
                  setAviso({
                    tipo: "confirmar",
                    titulo: "Desfazer amizade?",
                    mensagem: `${a.name} sai da sua lista de amigos. Dá para pedir de novo depois.`,
                    textoConfirmar: "Desfazer",
                    aoConfirmar: () => rodar(() => desfazerAmizade(a.id)),
                  })
                }
                // antes: className="shrink-0 rounded-lg px-2 py-1 text-xs font-bold text-apagado transition hover:text-red-300" com o texto "Desfazer"
                className="shrink-0 rounded-lg p-2 text-apagado transition hover:bg-red-500/10 hover:text-red-300 disabled:opacity-60"
              >
                {/* Ícone "remover pessoa" */}
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="9" cy="8" r="4" />
                  <path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1" />
                  <path d="M16 11h6" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-suave">
          Ainda sem amigos. Encontre jogadores na Comunidade e toque em <strong className="text-texto">Adicionar amigo</strong> no perfil deles.
        </p>
      )}
    </section>
  );
}
