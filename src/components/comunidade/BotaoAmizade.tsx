"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { desfazerAmizade, pedirAmizade, responderPedido } from "@/app/acoes/amizade";
import ModalAviso, { type Aviso } from "@/components/ui/ModalAviso";
import type { Relacao } from "@/lib/amizade-servidor";
import { conferirConquistas } from "@/lib/janelas";

// Botão de amizade no perfil público de outro jogador (04/12/2026).
export default function BotaoAmizade({
  outroId,
  nick,
  inicial,
  amizadeId,
  logado,
}: {
  outroId: string;
  nick: string;
  inicial: Relacao;
  amizadeId: string | null;
  logado: boolean;
}) {
  const router = useRouter();
  const caminho = usePathname();
  const [relacao, setRelacao] = useState<Relacao>(inicial);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [ocupado, iniciar] = useTransition();

  const primario =
    "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-neon px-5 text-sm font-extrabold text-neon-escuro shadow-[0_0_20px_rgba(0,255,136,0.35)] transition hover:scale-[1.03] hover:bg-neon-claro active:scale-[0.97] disabled:opacity-60";
  const secundario =
    "inline-flex h-11 items-center justify-center rounded-xl border border-borda-forte px-4 text-sm font-bold text-texto transition hover:border-neon hover:text-neon disabled:opacity-60";

  if (!logado) {
    return (
      <Link href={`/entrar?voltar=${encodeURIComponent(caminho)}`} className={primario}>
        ＋ Entre para adicionar amigo
      </Link>
    );
  }

  function rodar(acao: () => Promise<{ ok: true; relacao: Relacao } | { ok: false; erro: string }>) {
    iniciar(async () => {
      const r = await acao().catch(() => ({ ok: false as const, erro: "Não deu certo agora. Tente de novo." }));
      if (!r.ok) return setAviso({ tipo: "erro", titulo: "Não deu certo", mensagem: r.erro });
      setRelacao(r.relacao);
      router.refresh();
      conferirConquistas();
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <ModalAviso aviso={aviso} aoFechar={() => setAviso(null)} />
      {relacao === "nenhuma" && (
        <button type="button" onClick={() => rodar(() => pedirAmizade(outroId))} disabled={ocupado} className={primario}>
          ＋ Adicionar amigo
        </button>
      )}
      {relacao === "enviada" && (
        <>
          <span className="inline-flex h-11 items-center rounded-xl bg-neon/10 px-4 text-sm font-extrabold text-neon">Pedido enviado ✓</span>
          <button type="button" onClick={() => rodar(() => desfazerAmizade(outroId))} disabled={ocupado} className={secundario}>
            Cancelar pedido
          </button>
        </>
      )}
      {relacao === "recebida" && amizadeId && (
        <>
          <button type="button" onClick={() => rodar(() => responderPedido(amizadeId, true))} disabled={ocupado} className={primario}>
            Aceitar amizade
          </button>
          <button type="button" onClick={() => rodar(() => responderPedido(amizadeId, false))} disabled={ocupado} className={secundario}>
            Recusar
          </button>
        </>
      )}
      {relacao === "amigos" && (
        <>
          <span className="inline-flex h-11 items-center rounded-xl bg-neon/10 px-4 text-sm font-extrabold text-neon">🤝 Amigos</span>
          <button
            type="button"
            disabled={ocupado}
            onClick={() =>
              setAviso({
                tipo: "confirmar",
                titulo: "Desfazer amizade?",
                mensagem: `${nick} sai da sua lista de amigos. Dá para pedir de novo depois.`,
                textoConfirmar: "Desfazer",
                aoConfirmar: () => rodar(() => desfazerAmizade(outroId)),
              })
            }
            className={secundario}
          >
            Desfazer amizade
          </button>
        </>
      )}
    </div>
  );
}
