"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { apagarComentario, comentar, denunciarComentario } from "@/app/acoes/comentarios";
import Avatar from "@/components/conta/Avatar";
import ModalAviso, { type Aviso } from "@/components/ui/ModalAviso";
import SeloModerador from "./SeloModerador"; // 08/12/2026
import { LIMITE_COMENTARIO, validarComentario, type AlvoTipo } from "@/lib/comentarios";
import type { ComentarioTela } from "@/lib/comentarios-servidor";
import { conferirConquistas } from "@/lib/janelas";
import { haQuanto } from "@/lib/tempo";

// Comentários (04/12/2026): escrever (até 500 caracteres, com "Contém spoiler"), ler, apagar o próprio e denunciar.

// haQuanto foi para src/lib/tempo.ts (04/12/2026), para a página Comunidade usar também
export function TextoComSpoiler({ texto, spoiler }: { texto: string; spoiler: boolean }) {
  const [visivel, setVisivel] = useState(!spoiler);
  if (visivel) return <p className="whitespace-pre-line break-words text-sm leading-relaxed text-texto-2">{texto}</p>;
  return (
    <button
      type="button"
      onClick={() => setVisivel(true)}
      className="group relative block w-full overflow-hidden rounded-lg text-left"
      aria-label="Contém spoiler. Toque para ver."
    >
      <p aria-hidden="true" className="select-none whitespace-pre-line break-words text-sm leading-relaxed text-texto-2 blur-[6px]">
        {texto}
      </p>
      <span className="absolute inset-0 grid place-items-center bg-black/30 text-xs font-extrabold tracking-[0.08em] text-estrela transition group-hover:bg-black/20">
        ⚠ CONTÉM SPOILER · TOQUE PARA VER
      </span>
    </button>
  );
}

export default function Comentarios({
  alvoTipo,
  alvoId,
  titulo,
  inicial,
  logado,
  moderador = false,
}: {
  alvoTipo: AlvoTipo;
  alvoId: number;
  titulo: string;
  inicial: ComentarioTela[];
  logado: boolean;
  moderador?: boolean; // 08/12/2026: quem está vendo é moderador (pode apagar qualquer comentário)
}) {
  const router = useRouter();
  const caminho = usePathname();
  const [texto, setTexto] = useState("");
  const [spoiler, setSpoiler] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [denunciados, setDenunciados] = useState<Set<string>>(new Set(inicial.filter((c) => c.denunciei).map((c) => c.id)));
  const [apagados, setApagados] = useState<Set<string>>(new Set());
  const [enviando, iniciar] = useTransition();

  const lista = inicial.filter((c) => !apagados.has(c.id));
  const restam = LIMITE_COMENTARIO - texto.length;

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    const problema = validarComentario(texto);
    if (problema) return setErro(problema);
    setErro(null);
    iniciar(async () => {
      const r = await comentar(alvoTipo, alvoId, texto, spoiler).catch(() => ({ ok: false as const, erro: "Não deu certo agora. Tente de novo." }));
      if (!r.ok) return setErro(r.erro);
      setTexto("");
      setSpoiler(false);
      router.refresh();
      conferirConquistas();
    });
  }

  function apagar(id: string) {
    setAviso({
      tipo: "confirmar",
      titulo: "Apagar comentário?",
      mensagem: "Ele some para todo mundo e não dá para desfazer.",
      textoConfirmar: "Apagar",
      aoConfirmar: () =>
        iniciar(async () => {
          const r = await apagarComentario(id).catch(() => ({ ok: false as const, erro: "Não deu certo agora." }));
          if (!r.ok) return setAviso({ tipo: "erro", titulo: "Não deu certo", mensagem: r.erro });
          setApagados((s) => new Set(s).add(id));
          router.refresh();
        }),
    });
  }

  function denunciar(id: string) {
    setAviso({
      tipo: "confirmar",
      titulo: "Denunciar comentário?",
      mensagem: "Use para ofensas, spam ou spoiler sem aviso. Com 3 denúncias o comentário some e vai para revisão.",
      textoConfirmar: "Denunciar",
      aoConfirmar: () =>
        iniciar(async () => {
          const r = await denunciarComentario(id).catch(() => ({ ok: false as const, erro: "Não deu certo agora." }));
          if (!r.ok) return setAviso({ tipo: "erro", titulo: "Não deu certo", mensagem: r.erro });
          setDenunciados((s) => new Set(s).add(id));
          setAviso({ tipo: "sucesso", titulo: "Denúncia enviada", mensagem: "Obrigado por ajudar a manter a comunidade legal." });
          router.refresh();
        }),
    });
  }

  return (
    <section id="comentarios" className="scroll-mt-24">
      <ModalAviso aviso={aviso} aoFechar={() => setAviso(null)} />
      <h2 className="mb-1 font-display text-[32px] tracking-[0.04em]">
        Comentários <span className="text-xl text-apagado">{lista.length}</span>
      </h2>
      <p className="mb-4 text-xs text-apagado">
        O que você achou de {titulo}? Leia as{" "}
        <Link href="/termos#regras-da-comunidade" className="font-bold text-neon hover:underline">
          Regras da comunidade
        </Link>
        .
      </p>

      {logado ? (
        <form onSubmit={enviar} className="mb-6 flex flex-col gap-3 rounded-2xl border border-borda bg-painel p-4">
          <label htmlFor={`comentario-${alvoId}`} className="sr-only">
            Seu comentário
          </label>
          <textarea
            id={`comentario-${alvoId}`}
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value.slice(0, LIMITE_COMENTARIO));
              if (erro) setErro(null);
            }}
            rows={3}
            maxLength={LIMITE_COMENTARIO}
            placeholder="Escreva um comentário…"
            className="w-full resize-y rounded-xl border border-borda bg-fundo-escuro px-4 py-3 text-sm text-texto outline-none transition placeholder:text-apagado focus:border-neon"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-suave">
              <input type="checkbox" checked={spoiler} onChange={(e) => setSpoiler(e.target.checked)} className="h-4 w-4 accent-[#ffc800]" />
              Contém spoiler
            </label>
            <div className="flex items-center gap-3">
              <span className={`text-xs font-bold ${restam < 50 ? "text-estrela" : "text-apagado"}`} aria-live="polite">
                {restam}
              </span>
              <button
                type="submit"
                disabled={enviando || texto.trim().length < 2}
                className="rounded-xl bg-neon px-5 py-2.5 text-sm font-extrabold text-neon-escuro transition hover:scale-[1.03] hover:bg-neon-claro active:scale-[0.97] disabled:opacity-50 disabled:hover:scale-100"
              >
                {enviando ? "Enviando…" : "Comentar"}
              </button>
            </div>
          </div>
          {erro && (
            <p role="alert" className="text-sm font-bold text-red-300">
              {erro}
            </p>
          )}
        </form>
      ) : (
        <Link
          href={`/entrar?voltar=${encodeURIComponent(`${caminho}#comentarios`)}`}
          className="mb-6 flex items-center justify-center rounded-2xl border border-dashed border-borda-forte p-5 text-sm font-bold text-suave transition hover:border-neon hover:text-neon"
        >
          💬 Entre na sua conta para comentar
        </Link>
      )}

      {lista.length === 0 ? (
        <p className="text-sm text-suave">Ninguém comentou ainda. Que tal ser o primeiro?</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {lista.map((c) => (
            <li key={c.id} className="flex gap-3 rounded-2xl border border-borda bg-painel p-4">
              <Link href={`/jogador/${c.autor.id}`} className="shrink-0" aria-label={`Perfil de ${c.autor.nome}`}>
                <Avatar foto={c.autor.foto} classe={c.autor.classe} tamanho={40} moldura={c.autor.moldura} simples />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <Link href={`/jogador/${c.autor.id}`} className="truncate text-sm font-extrabold hover:text-neon">
                    {c.autor.nome}
                  </Link>
                  <span className="rounded-md bg-neon/15 px-1.5 py-0.5 text-[10px] font-extrabold tracking-[0.06em] text-neon">NÍV. {c.autor.nivel}</span>
                  {c.autor.moderador && <SeloModerador />}
                  <span className="text-xs text-apagado" suppressHydrationWarning>
                    {haQuanto(c.criadoEm)}
                  </span>
                </div>
                <TextoComSpoiler texto={c.texto} spoiler={c.spoiler} />
                {logado && (
                  <div className="mt-2 flex gap-3 text-xs font-bold">
                    {/* antes (08/12/2026): {c.meu ? ( — agora o moderador também vê "Apagar" nos comentários dos outros */}
                    {c.meu || moderador ? (
                      <button type="button" onClick={() => apagar(c.id)} disabled={enviando} className="text-apagado transition hover:text-red-300">
                        Apagar
                      </button>
                    ) : denunciados.has(c.id) ? (
                      <span className="text-apagado">Denunciado</span>
                    ) : (
                      <button type="button" onClick={() => denunciar(c.id)} disabled={enviando} className="text-apagado transition hover:text-estrela">
                        Denunciar
                      </button>
                    )}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
