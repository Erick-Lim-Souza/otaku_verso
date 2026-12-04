"use client";

// Instalação do OtakuVerso como app (PWA), 04/12/2026.
// O Chrome/Edge do Android avisa que dá para instalar com o evento "beforeinstallprompt".
// Guardamos esse evento aqui para o botão "Instalar app" usar quando a pessoa tocar nele.
// O Safari do iPhone não tem esse evento: lá a instalação é manual (Compartilhar > Adicionar à Tela de Início).

type EventoInstalar = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let eventoGuardado: EventoInstalar | null = null;
let instalado = false;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());

/** Chamado uma vez pelo RegistrarPWA, no layout. */
export function escutarInstalacao() {
  const aoOferecer = (e: Event) => {
    e.preventDefault(); // não mostra a faixa automática; o botão do menu decide a hora
    eventoGuardado = e as EventoInstalar;
    avisar();
  };
  const aoInstalar = () => {
    eventoGuardado = null;
    instalado = true;
    avisar();
  };
  window.addEventListener("beforeinstallprompt", aoOferecer);
  window.addEventListener("appinstalled", aoInstalar);
  return () => {
    window.removeEventListener("beforeinstallprompt", aoOferecer);
    window.removeEventListener("appinstalled", aoInstalar);
  };
}

export function assinarInstalacao(f: () => void) {
  ouvintes.add(f);
  return () => {
    ouvintes.delete(f);
  };
}

/** Já está aberto como app (instalado)? */
export function abertoComoApp() {
  return (
    instalado ||
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function podeInstalarDireto() {
  return eventoGuardado !== null;
}

export function ehIphone() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

/** Abre a janela de instalação do navegador. Devolve true se a pessoa aceitou. */
export async function instalarApp() {
  if (!eventoGuardado) return false;
  const evento = eventoGuardado;
  eventoGuardado = null; // o navegador só deixa usar o evento uma vez
  await evento.prompt();
  const { outcome } = await evento.userChoice;
  avisar();
  return outcome === "accepted";
}
