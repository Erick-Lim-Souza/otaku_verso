"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { meuResumo } from "@/app/acoes/perfil";
import Avatar from "@/components/conta/Avatar";
// import { Planeta } from "@/components/layout/Logo"; // antes de 06/12/2026
import LogoOrbita from "@/components/sobre/LogoOrbita";
import Janela from "@/components/ui/Janela";
import { authClient } from "@/lib/auth-client";
import { marcarJanela, RECEM_ENTROU, SAIU_DA_CONTA } from "@/lib/janelas";

// Janelas de "Bem-vindo de volta" (logo depois de entrar) e "Volte logo" (ao sair), 04/12/2026.
// O formulário de Entrar deixa um marcador no sessionStorage; o botão Sair dispara SAIU_DA_CONTA.

type Volta = { nick: string; foto: string | null; classe: string | null; moldura: string | null; nivel: number | null; xp: number | null };

const estiloPrimario =
  "inline-flex h-12 items-center justify-center rounded-xl bg-neon px-6 text-[15px] font-extrabold text-neon-escuro shadow-[0_0_24px_rgba(0,255,136,0.35)] transition hover:scale-[1.03] hover:bg-neon-claro active:scale-[0.97]";
const estiloSecundario =
  "inline-flex h-12 items-center justify-center rounded-xl border border-borda-forte px-6 text-[15px] font-bold text-texto transition hover:border-neon hover:text-neon";

// Posições das estrelinhas que "explodem" em volta do avatar
const ESTRELAS = [
  [-70, -40], [70, -45], [-85, 20], [85, 15], [-45, 70], [50, 72], [0, -85], [-20, 85],
] as const;

export default function JanelasDaConta() {
  const { data: sessao } = authClient.useSession();
  const [volta, setVolta] = useState<Volta | null>(null);
  const [saida, setSaida] = useState<string | null>(null);

  // Bem-vindo de volta: quando a sessão chega e o marcador do login está lá
  useEffect(() => {
    if (!sessao) return;
    let marcado = false;
    try {
      marcado = sessionStorage.getItem(RECEM_ENTROU) === "1";
      if (marcado) sessionStorage.removeItem(RECEM_ENTROU);
    } catch {
      /* sem sessionStorage: sem janela */
    }
    if (!marcado) return;
    const u = sessao.user;
    const base: Volta = { nick: u.name, foto: u.image ?? null, classe: u.classe ?? null, moldura: u.moldura ?? null, nivel: null, xp: null };
    marcarJanela(true);
    meuResumo()
      .then((r) => setVolta({ ...base, nivel: r?.nivel ?? null, xp: r?.xp ?? null }))
      .catch(() => setVolta(base));
  }, [sessao]);

  // Volte logo: o menu da conta avisa com o nick de quem saiu
  useEffect(() => {
    const aoSair = (e: Event) => {
      marcarJanela(true);
      setSaida((e as CustomEvent<string>).detail || "jogador");
    };
    window.addEventListener(SAIU_DA_CONTA, aoSair);
    return () => window.removeEventListener(SAIU_DA_CONTA, aoSair);
  }, []);

  function fecharVolta() {
    marcarJanela(false);
    setVolta(null);
  }
  function fecharSaida() {
    marcarJanela(false);
    setSaida(null);
  }

  return (
    <>
      <Janela aberta={volta !== null} aoFechar={fecharVolta} rotulo="bem-vindo-volta-titulo">
        {volta && (
          <>
            <div className="relative grid h-[130px] w-[130px] place-items-center">
              {ESTRELAS.map(([x, y], i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className="estrela-explodir absolute text-lg text-neon"
                  style={{ ["--x" as string]: `${x}px`, ["--y" as string]: `${y}px`, animationDelay: `${0.15 + i * 0.04}s` }}
                >
                  ✦
                </span>
              ))}
              <span className="anim-girar-entrada">
                <Avatar foto={volta.foto} classe={volta.classe} tamanho={104} moldura={volta.moldura} />
              </span>
            </div>
            <h2 id="bem-vindo-volta-titulo" className="font-display text-[38px] leading-none tracking-[0.04em]">
              Bem-vindo de volta, <span className="text-neon">{volta.nick}</span>!
            </h2>
            {volta.nivel !== null && (
              <p className="text-xs font-extrabold tracking-[0.12em] text-neon">
                NÍVEL {volta.nivel} · {volta.xp} XP
              </p>
            )}
            <p className="text-sm leading-relaxed text-texto-2">O multiverso sentiu a sua falta. Bora continuar de onde parou?</p>
            <div className="mt-1 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
              <Link href="/minha-lista" onClick={fecharVolta} className={estiloPrimario} autoFocus>
                Ver minha lista
              </Link>
              <Link href="/explorar" onClick={fecharVolta} className={estiloSecundario}>
                Explorar
              </Link>
            </div>
          </>
        )}
      </Janela>

      <Janela aberta={saida !== null} aoFechar={fecharSaida} rotulo="volte-logo-titulo">
        {/* antes de 06/12/2026: caixa de 110px com <Planeta tamanho={96} fundo="#111a15" /> */}
        <div className="relative -my-3 grid h-[170px] w-[170px] place-items-center">
          <span className="anim-afastar">
            <LogoOrbita tamanho={170} fundo="#111a15" decorativa />
          </span>
          <span className="anim-acenar absolute -right-2 bottom-1 text-4xl" aria-hidden="true">
            👋
          </span>
        </div>
        <h2 id="volte-logo-titulo" className="font-display text-[38px] leading-none tracking-[0.04em]">
          Volte logo, <span className="text-neon">{saida}</span>!
        </h2>
        <p className="text-sm leading-relaxed text-texto-2">Sua lista e suas conquistas ficam guardadas aqui, esperando a próxima aventura.</p>
        <button type="button" onClick={fecharSaida} autoFocus className={`${estiloPrimario} mt-1`}>
          Até mais!
        </button>
      </Janela>
    </>
  );
}
