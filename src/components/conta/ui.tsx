"use client";

import { useId, useState } from "react";
import { OUTRO } from "@/lib/jogador";

// Peças comuns dos formulários de conta (entrar, cadastro, configurações).

export const estiloCampo =
  "h-11 w-full rounded-[10px] border border-borda bg-fundo-escuro px-3 text-sm text-texto outline-none transition placeholder:text-apagado focus:border-neon";
export const estiloRotulo = "mb-1.5 block text-xs font-bold tracking-[0.06em] text-suave";
// Antes das animações (04/12/2026):
// export const estiloBotao =
//   "inline-flex h-11 items-center justify-center rounded-xl bg-neon px-6 text-[15px] font-extrabold text-neon-escuro shadow-[0_0_24px_rgba(0,255,136,0.25)] transition hover:bg-neon-claro disabled:cursor-not-allowed disabled:opacity-50";
// export const estiloBotaoSecundario =
//   "inline-flex h-11 items-center justify-center rounded-xl border border-borda-forte px-6 text-[15px] font-bold text-texto transition hover:border-neon hover:text-neon disabled:opacity-50";
// Agora os botões crescem um pouco no hover e "afundam" ao clicar (desligado quando estão travados).
export const estiloBotao =
  "inline-flex h-11 items-center justify-center rounded-xl bg-neon px-6 text-[15px] font-extrabold text-neon-escuro shadow-[0_0_24px_rgba(0,255,136,0.25)] transition hover:bg-neon-claro enabled:hover:scale-[1.03] enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50";
export const estiloBotaoSecundario =
  "inline-flex h-11 items-center justify-center rounded-xl border border-borda-forte px-6 text-[15px] font-bold text-texto transition hover:border-neon hover:text-neon enabled:hover:scale-[1.03] enabled:active:scale-[0.97] disabled:opacity-50";

export function Campo({
  rotulo,
  ajuda,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { rotulo: string; ajuda?: string }) {
  const id = useId();
  // Ver/esconder senha (04/12/2026): campos de senha ganham um olho no canto direito.
  // Antes: <input id={id} className={estiloCampo} {...props} /> para todos os campos.
  const [mostrar, setMostrar] = useState(false);
  const ehSenha = props.type === "password";
  return (
    <div>
      <label htmlFor={id} className={estiloRotulo}>
        {rotulo}
      </label>
      {ehSenha ? (
        <div className="relative">
          <input id={id} className={`${estiloCampo} pr-12`} {...props} type={mostrar ? "text" : "password"} />
          <button
            type="button"
            onClick={() => setMostrar((v) => !v)}
            aria-label={mostrar ? "Esconder senha" : "Mostrar senha"}
            aria-pressed={mostrar}
            aria-controls={id}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-[10px] text-apagado transition hover:text-neon focus-visible:text-neon"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
              <circle cx="12" cy="12" r="3" />
              {mostrar && <path d="M4 4l16 16" />}
            </svg>
          </button>
        </div>
      ) : (
        <input id={id} className={estiloCampo} {...props} />
      )}
      {ajuda && <p className="mt-1 text-xs text-apagado">{ajuda}</p>}
    </div>
  );
}

/** Mensagem de erro ou sucesso dentro do formulário. */
export function Mensagem({ tipo, children }: { tipo: "erro" | "ok"; children: React.ReactNode }) {
  return (
    <p
      role={tipo === "erro" ? "alert" : "status"}
      className={`rounded-lg border px-3 py-2 text-sm ${
        tipo === "erro" ? "border-red-500/40 bg-red-500/10 text-red-300" : "border-neon/40 bg-neon/10 text-neon"
      }`}
    >
      {children}
    </p>
  );
}

/**
 * Escolha em "chips" com a opção "Outro", que abre um campo de texto livre.
 * valor = texto final (uma das opções ou o que a pessoa digitou).
 */
export function EscolhaComOutro({
  rotulo,
  opcoes,
  valor,
  aoMudar,
}: {
  rotulo: string;
  opcoes: string[];
  valor: string;
  aoMudar: (v: string) => void;
}) {
  const idOutro = useId();
  const ehOutro = valor !== "" && !opcoes.includes(valor);
  const [outroAberto, setOutroAberto] = useState(ehOutro);
  const ativo = (o: string) => (o === OUTRO ? outroAberto : !outroAberto && valor === o);

  return (
    <fieldset>
      <legend className={estiloRotulo}>{rotulo}</legend>
      <div className="flex flex-wrap gap-2">
        {opcoes.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={ativo(o)}
            onClick={() => {
              if (o === OUTRO) {
                setOutroAberto(true);
                aoMudar(ehOutro ? valor : "");
              } else {
                setOutroAberto(false);
                aoMudar(o);
              }
            }}
            className={`rounded-full border px-3.5 py-1.5 text-[13px] font-bold transition ${
              ativo(o) ? "border-neon bg-neon text-neon-escuro" : "border-borda text-suave hover:border-neon hover:text-neon"
            }`}
          >
            {o}
          </button>
        ))}
      </div>
      {outroAberto && (
        <div className="mt-2">
          <label htmlFor={idOutro} className="sr-only">
            {rotulo}: qual?
          </label>
          <input
            id={idOutro}
            className={estiloCampo}
            placeholder="Escreva qual"
            maxLength={30}
            value={valor}
            onChange={(e) => aoMudar(e.target.value)}
          />
        </div>
      )}
    </fieldset>
  );
}

/** Caixa de seleção simples (gênero, idioma). */
export function Selecao({
  rotulo,
  opcoes,
  valor,
  aoMudar,
}: {
  rotulo: string;
  opcoes: { valor: string; rotulo: string }[];
  valor: string;
  aoMudar: (v: string) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={estiloRotulo}>
        {rotulo}
      </label>
      <select id={id} className={estiloCampo} value={valor} onChange={(e) => aoMudar(e.target.value)}>
        <option value="">Escolha…</option>
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.rotulo}
          </option>
        ))}
      </select>
    </div>
  );
}
