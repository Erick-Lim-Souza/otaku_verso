"use client";

import { useState, useTransition } from "react";
import { definirPerfilPublico } from "@/app/acoes/perfil";
import { conferirConquistas } from "@/lib/janelas";
import BotaoCopiarLink from "@/components/jogador/BotaoCopiarLink";
import { estiloBotaoSecundario } from "./ui";

// Configurações > Perfil público (04/12/2026). Começa desligado: só quem ligar aparece para os outros.
export default function SecaoPerfilPublico({
  userId,
  publico,
  bancoPronto,
  mensagem,
}: {
  userId: string;
  publico: boolean;
  bancoPronto: boolean;
  /** Convite que vai junto do link ao compartilhar (04/12/2026) */
  mensagem?: string;
}) {
  const [ligado, setLigado] = useState(publico);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();
  const link = `/jogador/${userId}`;

  function mudar(novo: boolean) {
    setErro(null);
    setLigado(novo);
    iniciar(async () => {
      const r = await definirPerfilPublico(novo);
      if (!r.ok) {
        setLigado(!novo);
        setErro(r.erro);
      } else conferirConquistas(); // "Portas abertas" (04/12/2026)
    });
  }

  return (
    <section id="perfil-publico" className="scroll-mt-24 rounded-2xl border border-borda bg-painel p-6 md:p-7">
      <h2 className="font-display text-[28px] leading-none tracking-[0.04em]">Perfil público</h2>
      <p className="mt-2 text-sm text-suave">
        Mostra para qualquer pessoa com o link o seu nick, avatar, nível, conquistas e a sua lista. E-mail, data de nascimento e
        gênero nunca aparecem.
      </p>
      <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm font-bold">
        <input
          type="checkbox"
          role="switch"
          className="h-5 w-5 accent-[#00ff88]"
          checked={ligado}
          disabled={!bancoPronto || salvando}
          onChange={(e) => mudar(e.target.checked)}
        />
        Deixar meu perfil público
        {salvando && <span className="text-xs font-normal text-apagado">Salvando…</span>}
      </label>
      {erro && <p className="mt-2 text-sm text-red-300">{erro}</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        {ligado && <BotaoCopiarLink caminho={link} mensagem={mensagem} />}
        <a href={link} className={estiloBotaoSecundario}>
          {ligado ? "Ver meu perfil público" : "Ver como fica"}
        </a>
      </div>
    </section>
  );
}
