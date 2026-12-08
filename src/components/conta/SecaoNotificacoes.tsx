"use client";

import { useState } from "react";
import { salvarPreferenciasNotificacao } from "@/app/acoes/notificacoes";
import { NOTIFICACOES_MUDARAM, OPCOES_NOTIFICACAO, type PreferenciasNotificacao } from "@/lib/notificacoes";
import { estiloBotao, Mensagem } from "./ui";
import BlocoAparelho from "./BlocoAparelho"; // notificações no aparelho (08/12/2026)

// Aba Notificações das Configurações (08/12/2026): liga e desliga cada tipo de aviso do sino.
// Por enquanto os avisos aparecem só no site. E-mail e celular ficam para uma próxima versão.
export default function SecaoNotificacoes({ inicial, bancoPronto }: { inicial: PreferenciasNotificacao; bancoPronto: boolean }) {
  const [p, setP] = useState(inicial);
  const [ocupado, setOcupado] = useState(false);
  const [retorno, setRetorno] = useState<{ tipo: "erro" | "ok"; texto: string } | null>(null);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setOcupado(true);
    setRetorno(null);
    const r = await salvarPreferenciasNotificacao(p).catch(() => ({ ok: false as const, erro: "Não foi possível salvar agora." }));
    setOcupado(false);
    if (!r.ok) return setRetorno({ tipo: "erro", texto: r.erro });
    setRetorno({ tipo: "ok", texto: "Salvo!" });
    window.dispatchEvent(new Event(NOTIFICACOES_MUDARAM));
  }

  return (
    <section className="rounded-2xl border border-borda bg-painel p-6 md:p-7">
      <h2 className="font-display text-[28px] leading-none tracking-[0.04em]">Notificações</h2>
      {/* antes: "Escolha o que aparece no sino do topo do site. ..." */}
      <p className="mt-1.5 text-sm text-suave">Escolha o que aparece no sino do topo do site e nos aparelhos ativados. Desligar um tipo não apaga os avisos que já chegaram.</p>
      <form onSubmit={salvar} className="mt-5 flex flex-col gap-4">
        {OPCOES_NOTIFICACAO.map((o) => (
          <label key={o.campo} className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 accent-[#00ff88]"
              checked={p[o.campo]}
              onChange={(e) => setP((x) => ({ ...x, [o.campo]: e.target.checked }))}
            />
            <span>
              {o.rotulo}
              <span className="block text-xs text-apagado">{o.ajuda}</span>
            </span>
          </label>
        ))}
        {/* antes: <p>Avisos por e-mail e no celular chegam em uma próxima versão.</p> */}
        <p className="text-xs text-apagado">Avisos por e-mail chegam em uma próxima versão.</p>
        {retorno && <Mensagem tipo={retorno.tipo}>{retorno.texto}</Mensagem>}
        <button type="submit" className={`${estiloBotao} w-fit`} disabled={!bancoPronto || ocupado}>
          {ocupado ? "Salvando…" : "Salvar notificações"}
        </button>
      </form>
      <div className="mt-6">
        <BlocoAparelho bancoPronto={bancoPronto} />
      </div>
    </section>
  );
}
