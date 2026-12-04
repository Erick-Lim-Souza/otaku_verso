"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Avatar from "./Avatar";
import { estiloBotao, estiloBotaoSecundario } from "./ui";
import { CarregandoTela } from "@/components/ui/CarregandoPlaneta";
import ModalAviso, { type Aviso } from "@/components/ui/ModalAviso";

// Seção "Foto de perfil" das configurações: escolher, pré-visualizar, salvar e remover.
const TIPOS = ["image/jpeg", "image/png", "image/webp"];
const MAX = 2 * 1024 * 1024;

export default function SecaoFoto({ foto, classe, bancoPronto }: { foto: string | null; classe: string; bancoPronto: boolean }) {
  const router = useRouter();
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
      },
    });
  }

  return (
    <section className="rounded-2xl border border-borda bg-painel p-6 md:p-7">
      <h2 className="font-display text-[28px] leading-none tracking-[0.04em]">Foto de perfil</h2>
      <p className="mt-1.5 text-sm text-suave">JPG, PNG ou WEBP, até 2 MB. Sem foto, o avatar é o emblema da sua classe.</p>
      <div className="mt-5 flex flex-wrap items-center gap-5">
        {previa ? (
          // Prévia local (blob:), antes de enviar
          // eslint-disable-next-line @next/next/no-img-element
          <img src={previa} alt="Prévia da nova foto" className="h-24 w-24 rounded-full border-2 border-neon object-cover" />
        ) : (
          <Avatar foto={atual} classe={classe} tamanho={96} className="border-2 border-neon" />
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
      {enviando && <CarregandoTela texto="Enviando…" />}
      <ModalAviso aviso={aviso} aoFechar={() => setAviso(null)} />
    </section>
  );
}
