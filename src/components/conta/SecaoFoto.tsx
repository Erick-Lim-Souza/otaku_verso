"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { conferirConquistas } from "@/lib/janelas";
import Avatar from "./Avatar";
import { estiloBotao, estiloBotaoSecundario } from "./ui";
import { CarregandoTela } from "@/components/ui/CarregandoPlaneta";
import ModalAviso, { type Aviso } from "@/components/ui/ModalAviso";
import { authClient } from "@/lib/auth-client";
// import { AVATARES, urlDoAvatar } from "@/lib/avatares"; // antes de 08/12/2026
import { AVATARES, RACAS_AVATAR, avatarValido, urlDoAvatar } from "@/lib/avatares";
// antes (08/12/2026): import { GRUPOS_MOLDURA, MOLDURAS, molduraValida, type GrupoMoldura } from "@/lib/molduras";
import {
  GRUPOS_MOLDURA,
  MOLDURAS,
  PROGRESSO_VAZIO,
  comoLiberar,
  molduraValida,
  situacaoMoldura,
  type GrupoMoldura,
  type ProgressoMoldura,
} from "@/lib/molduras";
import { escolherAvatar, escolherMoldura } from "@/app/acoes/aparencia";

// Seção "Foto de perfil" das configurações: escolher, pré-visualizar, salvar e remover.
// Desde 04/12/2026 virou "Aparência": também escolhe um dos 10 avatares do site e a moldura animada.
const TIPOS = ["image/jpeg", "image/png", "image/webp"];
const MAX = 2 * 1024 * 1024;

// export default function SecaoFoto({ foto, classe, bancoPronto }: { foto: string | null; classe: string; bancoPronto: boolean }) {
export default function SecaoFoto({
  foto,
  classe,
  moldura = null,
  bancoPronto,
  progresso = PROGRESSO_VAZIO,
}: {
  foto: string | null;
  classe: string;
  moldura?: string | null;
  bancoPronto: boolean;
  /** Nível e metas do jogador: destravam molduras (08/12/2026) */
  progresso?: ProgressoMoldura;
}) {
  const router = useRouter();
  const { refetch } = authClient.useSession(); // atualiza o avatar do menu do topo depois de salvar
  const [salvando, iniciar] = useTransition();
  const [molduraAtual, setMolduraAtual] = useState(molduraValida(moldura));
  const [molduraEscolhida, setMolduraEscolhida] = useState(molduraValida(moldura));
  const [aba, setAba] = useState<GrupoMoldura>(MOLDURAS.find((m) => m.id === molduraValida(moldura))?.grupo ?? GRUPOS_MOLDURA[0]);
  const [avatarEscolhido, setAvatarEscolhido] = useState<string | null>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const [atual, setAtual] = useState(foto);
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [previa, setPrevia] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);

  function escolher(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!TIPOS.includes(f.type)) return setAviso({ tipo: "erro", titulo: "Formato não aceito", mensagem: "Use uma imagem JPG, PNG ou WEBP." });
    if (f.size > MAX) return setAviso({ tipo: "erro", titulo: "Imagem grande demais", mensagem: "A foto pode ter no máximo 2 MB." });
    if (previa) URL.revokeObjectURL(previa);
    setArquivo(f);
    setPrevia(URL.createObjectURL(f));
  }

  async function salvar() {
    if (!arquivo) return;
    setEnviando(true);
    const dados = new FormData();
    dados.append("foto", arquivo);
    const r = await fetch("/api/perfil/foto", { method: "POST", body: dados }).catch(() => null);
    const json = r ? await r.json().catch(() => ({})) : {};
    setEnviando(false);
    if (!r || !r.ok) return setAviso({ tipo: "erro", titulo: "Não deu certo", mensagem: json.erro ?? "Tente de novo em instantes." });
    setAtual(json.url);
    setArquivo(null);
    if (previa) URL.revokeObjectURL(previa);
    setPrevia(null);
    setAviso({ tipo: "sucesso", titulo: "Foto atualizada!", mensagem: "Sua nova foto já aparece no perfil." });
    router.refresh();
    conferirConquistas(); // alguma conquista nova? (04/12/2026)
    refetch();
  }

  function remover() {
    setAviso({
      tipo: "confirmar",
      titulo: "Remover a foto?",
      mensagem: "Seu avatar volta a ser o emblema da sua classe.",
      textoConfirmar: "Remover",
      aoConfirmar: async () => {
        setEnviando(true);
        const r = await fetch("/api/perfil/foto", { method: "DELETE" }).catch(() => null);
        setEnviando(false);
        if (!r || !r.ok) return setAviso({ tipo: "erro", titulo: "Não deu certo", mensagem: "Tente de novo em instantes." });
        setAtual(null);
        router.refresh();
        conferirConquistas(); // alguma conquista nova? (04/12/2026)
        refetch();
      },
    });
  }

  function usarAvatar() {
    if (!avatarEscolhido) return;
    iniciar(async () => {
      const r = await escolherAvatar(avatarEscolhido).catch(() => null);
      if (!r || !r.ok) return setAviso({ tipo: "erro", titulo: "Não deu certo", mensagem: r && !r.ok ? r.erro : "Tente de novo em instantes." });
      // setAtual(urlDoAvatar(avatarEscolhido as (typeof AVATARES)[number]["id"])); // antes de 08/12/2026
      if (avatarValido(avatarEscolhido)) setAtual(urlDoAvatar(avatarEscolhido));
      setAvatarEscolhido(null);
      setAviso({ tipo: "sucesso", titulo: "Avatar atualizado!", mensagem: "Seu novo avatar já aparece no perfil e no menu." });
      router.refresh();
      conferirConquistas(); // alguma conquista nova? (04/12/2026)
      refetch();
    });
  }

  function usarMoldura() {
    iniciar(async () => {
      const r = await escolherMoldura(molduraEscolhida).catch(() => null);
      if (!r || !r.ok) return setAviso({ tipo: "erro", titulo: "Não deu certo", mensagem: r && !r.ok ? r.erro : "Tente de novo em instantes." });
      setMolduraAtual(molduraEscolhida);
      setAviso({ tipo: "sucesso", titulo: "Moldura salva!", mensagem: "Ela já aparece no seu perfil." });
      router.refresh();
      conferirConquistas(); // alguma conquista nova? (04/12/2026)
      refetch();
    });
  }

  const escolhidaLiberada = situacaoMoldura(molduraEscolhida, progresso).liberada;

  // Prévia: o avatar que vai ficar (escolhido agora ou o atual) dentro da moldura escolhida
  // const fotoPrevia = avatarEscolhido ? `/avatares/${avatarEscolhido}.svg` : atual; // antes de 08/12/2026
  const fotoPrevia = avatarEscolhido && avatarValido(avatarEscolhido) ? urlDoAvatar(avatarEscolhido) : atual;

  return (
    <section className="rounded-2xl border border-borda bg-painel p-6 md:p-7">
      {/* Antes: <h2 ...>Foto de perfil</h2> */}
      <h2 className="font-display text-[28px] leading-none tracking-[0.04em]">Aparência</h2>
      <h3 className="mt-4 text-sm font-extrabold tracking-[0.06em] text-texto">SUA FOTO</h3>
      <p className="mt-1.5 text-sm text-suave">JPG, PNG ou WEBP, até 2 MB. Sem foto, o avatar é o emblema da sua classe.</p>
      <div className="mt-5 flex flex-wrap items-center gap-5">
        {previa ? (
          // Prévia local (blob:), antes de enviar
          // eslint-disable-next-line @next/next/no-img-element
          <img src={previa} alt="Prévia da nova foto" className="h-24 w-24 rounded-full border-2 border-neon object-cover" />
        ) : (
          // antes: <Avatar foto={atual} classe={classe} tamanho={96} className="border-2 border-neon" />
          <Avatar foto={atual} classe={classe} tamanho={96} moldura={molduraAtual} />
        )}
        <div className="flex flex-wrap gap-3">
          <input ref={entrada} type="file" accept={TIPOS.join(",")} className="sr-only" onChange={escolher} tabIndex={-1} />
          {arquivo ? (
            <>
              <button type="button" className={estiloBotao} onClick={salvar} disabled={!bancoPronto || enviando}>
                Salvar foto
              </button>
              <button
                type="button"
                className={estiloBotaoSecundario}
                onClick={() => {
                  if (previa) URL.revokeObjectURL(previa);
                  setPrevia(null);
                  setArquivo(null);
                }}
              >
                Cancelar
              </button>
            </>
          ) : (
            <>
              <button type="button" className={estiloBotao} onClick={() => entrada.current?.click()} disabled={!bancoPronto}>
                {atual ? "Trocar foto" : "Escolher foto"}
              </button>
              {atual && (
                <button type="button" className={estiloBotaoSecundario} onClick={remover} disabled={!bancoPronto}>
                  Remover
                </button>
              )}
            </>
          )}
        </div>
      </div>
      {/* Avatares do OtakuVerso */}
      <div className="mt-8 border-t border-borda pt-6">
        <h3 className="text-sm font-extrabold tracking-[0.06em] text-texto">OU ESCOLHA UM AVATAR DO OTAKUVERSO</h3>
        <p className="mt-1.5 text-sm text-suave">Personagens originais, criados para o site. Ao escolher um, a foto enviada é apagada.</p>
        {/* Antes de 08/12/2026: uma grade só com os 10 avatares SVG (um por raça). Agora: 20 avatares, masculino e feminino lado a lado. */}
        <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3">
          {RACAS_AVATAR.map((r) => (
            <div key={r.raca} className="rounded-xl border border-borda p-2">
              <p className="text-center text-[11px] font-extrabold tracking-[0.06em] text-texto">{r.nome.toUpperCase()}</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {AVATARES.filter((a) => a.raca === r.raca).map((a) => {
                  const marcado = avatarEscolhido === a.id || (!avatarEscolhido && atual === urlDoAvatar(a.id));
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setAvatarEscolhido(a.id)}
                      disabled={!bancoPronto}
                      aria-pressed={marcado}
                      aria-label={a.nome}
                      className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 text-[11px] font-bold transition hover:border-neon disabled:opacity-50 ${
                        marcado ? "border-neon bg-neon/10 text-neon" : "border-transparent text-suave"
                      }`}
                    >
                      <Avatar foto={urlDoAvatar(a.id)} tamanho={56} />
                      {a.versao}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        {avatarEscolhido && (
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className={estiloBotao} onClick={usarAvatar} disabled={!bancoPronto || salvando}>
              Usar este avatar
            </button>
            <button type="button" className={estiloBotaoSecundario} onClick={() => setAvatarEscolhido(null)}>
              Cancelar
            </button>
          </div>
        )}
      </div>

      {/* Molduras animadas */}
      <div className="mt-8 border-t border-borda pt-6">
        <h3 className="text-sm font-extrabold tracking-[0.06em] text-texto">MOLDURA DO AVATAR</h3>
        <p className="mt-1.5 text-sm text-suave">Ela aparece no seu perfil. No menu do topo aparece só o anel colorido.</p>
        <p className="mt-1 text-sm text-suave">
          Molduras com 🔒 destravam ao subir de nível ou ao bater uma meta. Você pode ver a prévia de todas. Seu nível: {progresso.nivel}.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-8">
          <div className="grid h-[150px] w-[150px] shrink-0 place-items-center">
            <Avatar foto={fotoPrevia} classe={classe} tamanho={104} moldura={molduraEscolhida} />
          </div>
          <div className="min-w-0 flex-1">
            <div role="tablist" className="flex flex-wrap gap-2">
              {GRUPOS_MOLDURA.map((g) => (
                <button
                  key={g}
                  type="button"
                  role="tab"
                  aria-selected={aba === g}
                  onClick={() => setAba(g)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition ${
                    aba === g ? "border-neon bg-neon text-neon-escuro" : "border-borda text-suave hover:border-neon hover:text-neon"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-3">
              {MOLDURAS.filter((m) => m.grupo === aba).map((m) => {
                const sit = situacaoMoldura(m.id, progresso);
                return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMolduraEscolhida(m.id)}
                  disabled={!bancoPronto}
                  aria-pressed={molduraEscolhida === m.id}
                  aria-label={sit.liberada ? m.nome : `${m.nome} (bloqueada: ${sit.falta})`}
                  className={`relative flex flex-col items-center gap-2 rounded-xl border px-2 pb-2 pt-3 text-center text-[11px] font-bold transition hover:border-neon disabled:opacity-50 ${
                    molduraEscolhida === m.id ? "border-neon bg-neon/10 text-neon" : "border-borda text-suave"
                  }`}
                >
                  <span className={sit.liberada ? "" : "opacity-60 grayscale-[60%]"}>
                    <Avatar foto={fotoPrevia} classe={classe} tamanho={48} moldura={m.id} />
                  </span>
                  {m.nome}
                  {!sit.liberada && (
                    <span className="text-[10px] font-extrabold text-suave">
                      <span aria-hidden="true">🔒 </span>
                      {sit.falta}
                    </span>
                  )}
                </button>
                );
              })}
            </div>
            {molduraEscolhida !== molduraAtual && (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                {!escolhidaLiberada && <p className="w-full text-sm font-bold text-suave">🔒 {comoLiberar(molduraEscolhida)}</p>}
                <button type="button" className={estiloBotao} onClick={usarMoldura} disabled={!bancoPronto || salvando || !escolhidaLiberada}>
                  Usar esta moldura
                </button>
                <button type="button" className={estiloBotaoSecundario} onClick={() => setMolduraEscolhida(molduraAtual)}>
                  Cancelar
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {(enviando || salvando) && <CarregandoTela texto={enviando ? "Enviando…" : "Salvando…"} />}
      {/* antes: {enviando && <CarregandoTela texto="Enviando…" />} */}
      <ModalAviso aviso={aviso} aoFechar={() => setAviso(null)} />
    </section>
  );
}
