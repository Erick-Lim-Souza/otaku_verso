"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { limparNotificacoes, marcarNotificacoesLidas, minhasNotificacoes } from "@/app/acoes/notificacoes";
import { CONQUISTAS_PENDENTES, PEDIDOS_DE_AMIZADE } from "@/lib/janelas";
import { NOTIFICACOES_MUDARAM, type NotificacaoTela } from "@/lib/notificacoes";
import { haQuanto } from "@/lib/tempo";

// Sino de notificações do cabeçalho (08/12/2026). Só aparece para quem está logado.
// Confere ao entrar, ao mudar de página e quando outra parte do site avisa (conquistas, amizades).
// Ao abrir, tudo passa a contar como lido.

const ICONE: Record<string, string> = {
  AMIZADE_PEDIDO: "🤝",
  AMIZADE_ACEITA: "🎉",
  CONQUISTA: "🏆",
  MODERACAO: "🛡️",
};

export default function SinoNotificacoes({ userId }: { userId: string }) {
  const caminho = usePathname();
  const [aberto, setAberto] = useState(false);
  const [lista, setLista] = useState<NotificacaoTela[]>([]);
  const [naoLidas, setNaoLidas] = useState(0);
  const [carregou, setCarregou] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);

  const conferir = useCallback(async () => {
    const r = await minhasNotificacoes().catch(() => null);
    setCarregou(true);
    if (!r) return;
    setLista(r.lista);
    setNaoLidas(r.naoLidas);
  }, []);

  useEffect(() => {
    let vivo = true;
    const rodar = () => {
      if (vivo) conferir();
    };
    rodar();
    window.addEventListener(NOTIFICACOES_MUDARAM, rodar);
    window.addEventListener(CONQUISTAS_PENDENTES, rodar);
    window.addEventListener(PEDIDOS_DE_AMIZADE, rodar);
    return () => {
      vivo = false;
      window.removeEventListener(NOTIFICACOES_MUDARAM, rodar);
      window.removeEventListener(CONQUISTAS_PENDENTES, rodar);
      window.removeEventListener(PEDIDOS_DE_AMIZADE, rodar);
    };
  }, [userId, caminho, conferir]);

  // Fecha ao clicar fora ou apertar Esc (mesmo jeito do menu da conta)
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

  async function abrir() {
    const vaiAbrir = !aberto;
    setAberto(vaiAbrir);
    if (vaiAbrir && naoLidas > 0) {
      setNaoLidas(0);
      await marcarNotificacoesLidas().catch(() => null);
      // A lista aberta continua destacando as novas até fechar
    }
    if (!vaiAbrir) setLista((l) => l.map((n) => ({ ...n, lida: true })));
  }

  async function limpar() {
    setLista([]);
    setNaoLidas(0);
    await limparNotificacoes().catch(() => null);
  }

  return (
    <div ref={caixa} className="relative">
      <button
        type="button"
        onClick={abrir}
        aria-expanded={aberto}
        aria-haspopup="dialog"
        aria-label={naoLidas > 0 ? `Notificações (${naoLidas} novas)` : "Notificações"}
        className="relative grid h-9 w-9 place-items-center rounded-full border border-borda text-texto transition hover:border-neon hover:text-neon"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {naoLidas > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-neon px-1 text-[11px] font-extrabold leading-none text-neon-escuro shadow-[0_0_10px_rgba(0,255,136,0.7)]"
          >
            {naoLidas > 99 ? "99+" : naoLidas}
          </span>
        )}
      </button>

      {aberto && (
        <div
          role="dialog"
          aria-label="Notificações"
          className="fixed inset-x-3 top-[64px] z-30 overflow-hidden rounded-xl border border-borda bg-painel shadow-[0_12px_40px_rgba(0,0,0,0.5)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+8px)] sm:w-[360px]"
        >
          <div className="flex items-center justify-between border-b border-borda px-4 py-3">
            <strong className="text-sm">Notificações</strong>
            <div className="flex items-center gap-3 text-xs">
              {lista.length > 0 && (
                <button type="button" onClick={limpar} className="font-bold text-apagado hover:text-neon">
                  Limpar
                </button>
              )}
              <Link href="/configuracoes?aba=notificacoes" onClick={() => setAberto(false)} className="font-bold text-apagado hover:text-neon">
                Ajustar
              </Link>
            </div>
          </div>
          <div className="max-h-[60vh] overflow-y-auto">
            {!carregou ? (
              <p className="px-4 py-6 text-center text-sm text-apagado">Carregando…</p>
            ) : lista.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-apagado">Nada por aqui ainda.</p>
            ) : (
              <ul>
                {lista.map((n) => {
                  const conteudo = (
                    <>
                      <span aria-hidden="true" className="text-lg leading-none">
                        {ICONE[n.tipo] ?? "🔔"}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className={`text-sm ${n.lida ? "text-suave" : "font-bold text-texto"}`}>{n.texto}</span>
                        <span className="text-xs text-apagado">{haQuanto(n.createdAt)}</span>
                      </span>
                      {!n.lida && <span aria-label="nova" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-neon" />}
                    </>
                  );
                  const classe = "flex items-start gap-3 border-b border-borda px-4 py-3 last:border-b-0";
                  return (
                    <li key={n.id}>
                      {n.link ? (
                        <Link href={n.link} onClick={() => setAberto(false)} className={`${classe} hover:bg-white/5`}>
                          {conteudo}
                        </Link>
                      ) : (
                        <div className={classe}>{conteudo}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
