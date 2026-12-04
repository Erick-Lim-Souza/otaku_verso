"use client";

import { useEffect } from "react";
import { escutarInstalacao } from "@/lib/pwa";

// Liga o modo app (PWA), 04/12/2026: registra o service worker (public/sw.js) e
// começa a escutar o aviso de "pode instalar" do navegador. Não desenha nada.
export default function RegistrarPWA() {
  useEffect(() => {
    const parar = escutarInstalacao();
    // Só no site publicado: em desenvolvimento o service worker atrapalharia as atualizações.
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch((erro) => {
        console.error("Falha ao registrar o service worker:", erro);
      });
    }
    return parar;
  }, []);
  return null;
}
