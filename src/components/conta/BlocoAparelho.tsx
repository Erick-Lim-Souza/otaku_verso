"use client";

import { useEffect, useState } from "react";
import { removerAparelho, salvarAparelho, testarAparelho } from "@/app/acoes/push";
import { estiloBotao, estiloBotaoSecundario, Mensagem } from "./ui";

// "Neste aparelho" (08/12/2026): liga e desliga as notificações do sistema (Web Push) neste
// celular ou computador. Os tipos de aviso são os mesmos escolhidos logo acima.

const CHAVE_PUBLICA = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

type Estado =
  | "carregando"
  | "sem-chaves" // o site ainda não tem as chaves VAPID
  | "sem-suporte" // navegador sem push
  | "iphone-instalar" // iPhone/iPad fora do app instalado
  | "bloqueado" // a pessoa negou a permissão
  | "desligado"
  | "ligado";

/** Converte a chave pública (base64 de URL) no formato que o navegador pede. */
function chaveParaBytes(base64: string): Uint8Array<ArrayBuffer> {
  const preenchido = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const bruto = atob(preenchido);
  const bytes = new Uint8Array(new ArrayBuffer(bruto.length));
  for (let i = 0; i < bruto.length; i++) bytes[i] = bruto.charCodeAt(i);
  return bytes;
}

function ehIos() {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
}

function appInstalado() {
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
}

/** Descrição curta do aparelho, ex.: "Android · Chrome" (só para a pessoa reconhecer). */
function descreverAparelho() {
  const ua = navigator.userAgent;
  const sistema = /Android/.test(ua) ? "Android" : ehIos() ? "iPhone/iPad" : /Windows/.test(ua) ? "Windows" : /Mac/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "Aparelho";
  const navegador = /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Navegador";
  return `${sistema} · ${navegador}${appInstalado() ? " (app)" : ""}`;
}

export default function BlocoAparelho({ bancoPronto }: { bancoPronto: boolean }) {
  const [estado, setEstado] = useState<Estado>("carregando");
  const [ocupado, setOcupado] = useState(false);
  const [retorno, setRetorno] = useState<{ tipo: "erro" | "ok"; texto: string } | null>(null);

  useEffect(() => {
    let vivo = true;
    (async () => {
      let e: Estado;
      if (!CHAVE_PUBLICA) e = "sem-chaves";
      else if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        e = ehIos() && !appInstalado() ? "iphone-instalar" : "sem-suporte";
      } else if (Notification.permission === "denied") e = "bloqueado";
      else {
        const reg = await navigator.serviceWorker.getRegistration();
        const inscricao = reg ? await reg.pushManager.getSubscription() : null;
        e = inscricao && Notification.permission === "granted" ? "ligado" : "desligado";
      }
      if (vivo) setEstado(e);
    })().catch(() => vivo && setEstado("sem-suporte"));
    return () => {
      vivo = false;
    };
  }, []);

  async function ativar() {
    setOcupado(true);
    setRetorno(null);
    try {
      // O pedido de permissão precisa vir do toque da pessoa (exigência do iPhone)
      const permissao = await Notification.requestPermission();
      if (permissao !== "granted") {
        setEstado(permissao === "denied" ? "bloqueado" : "desligado");
        return;
      }
      const reg = (await navigator.serviceWorker.getRegistration()) ?? (await navigator.serviceWorker.register("/sw.js", { scope: "/" }));
      await navigator.serviceWorker.ready;
      const inscricao =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chaveParaBytes(CHAVE_PUBLICA) }));
      const r = await salvarAparelho(inscricao.toJSON(), descreverAparelho());
      if (!r.ok) {
        await inscricao.unsubscribe().catch(() => {});
        setRetorno({ tipo: "erro", texto: r.erro });
        return;
      }
      setEstado("ligado");
      setRetorno({ tipo: "ok", texto: "Pronto! Este aparelho vai receber as notificações." });
    } catch (erro) {
      console.error("Falha ao ativar as notificações:", erro);
      setRetorno({ tipo: "erro", texto: "Não foi possível ativar neste aparelho. Tente de novo." });
    } finally {
      setOcupado(false);
    }
  }

  async function desativar() {
    setOcupado(true);
    setRetorno(null);
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      const inscricao = reg ? await reg.pushManager.getSubscription() : null;
      if (inscricao) {
        await removerAparelho(inscricao.endpoint);
        await inscricao.unsubscribe();
      }
      setEstado("desligado");
      setRetorno({ tipo: "ok", texto: "Este aparelho não vai mais receber notificações." });
    } catch (erro) {
      console.error("Falha ao desativar as notificações:", erro);
      setRetorno({ tipo: "erro", texto: "Não foi possível desativar agora. Tente de novo." });
    } finally {
      setOcupado(false);
    }
  }

  async function testar() {
    setOcupado(true);
    setRetorno(null);
    const r = await testarAparelho().catch(() => ({ ok: false as const, erro: "Não foi possível enviar o teste agora." }));
    setOcupado(false);
    setRetorno(r.ok ? { tipo: "ok", texto: "Teste enviado! Deve aparecer em alguns segundos." } : { tipo: "erro", texto: r.erro });
  }

  const travado = !bancoPronto || ocupado;

  return (
    <div className="flex flex-col gap-3 border-t border-borda pt-5">
      <h3 className="text-base font-extrabold">Neste aparelho</h3>
      <p className="text-sm text-suave">Receba os avisos escolhidos acima como notificação do celular ou do computador, mesmo com o site fechado. Cada aparelho é ativado separadamente.</p>

      {estado === "carregando" && <p className="text-sm text-apagado">Verificando este aparelho…</p>}
      {estado === "sem-chaves" && <p className="text-sm text-apagado">As notificações no aparelho chegam em breve.</p>}
      {estado === "sem-suporte" && <p className="text-sm text-apagado">Este navegador não aceita notificações. Tente pelo Chrome, Edge ou Firefox, ou pelo app instalado.</p>}
      {estado === "iphone-instalar" && (
        <p className="text-sm text-apagado">
          No iPhone e no iPad, as notificações só funcionam com o OtakuVerso instalado (iOS 16.4 ou mais novo): no Safari, toque em{" "}
          <strong className="text-texto">Compartilhar</strong> e depois em <strong className="text-texto">Adicionar à Tela de Início</strong>. Abra pelo ícone e volte aqui.
        </p>
      )}
      {estado === "bloqueado" && (
        <p className="text-sm text-apagado">As notificações foram bloqueadas neste aparelho. Para liberar, abra as configurações do navegador (ou do app) e permita notificações do OtakuVerso.</p>
      )}

      {retorno && <Mensagem tipo={retorno.tipo}>{retorno.texto}</Mensagem>}

      {estado === "desligado" && (
        <button type="button" onClick={ativar} className={`${estiloBotao} w-fit`} disabled={travado}>
          {ocupado ? "Ativando…" : "Ativar neste aparelho"}
        </button>
      )}
      {estado === "ligado" && (
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={testar} className={`${estiloBotao} w-fit`} disabled={travado}>
            {ocupado ? "Enviando…" : "Enviar teste"}
          </button>
          <button type="button" onClick={desativar} className={estiloBotaoSecundario} disabled={travado}>
            Desativar neste aparelho
          </button>
        </div>
      )}
    </div>
  );
}
