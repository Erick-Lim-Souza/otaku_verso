"use client";

import { useEffect } from "react";

// Marca <html data-rolou> quando a página desce um pouco; o CSS usa isso para
// deixar o cabeçalho mais compacto. Não desenha nada na tela.
export default function EfeitoRolagem() {
  useEffect(() => {
    const raiz = document.documentElement;
    let pedido = 0;
    const conferir = () => {
      pedido = 0;
      if (window.scrollY > 40) raiz.setAttribute("data-rolou", "");
      else raiz.removeAttribute("data-rolou");
    };
    const aoRolar = () => {
      if (!pedido) pedido = requestAnimationFrame(conferir);
    };
    conferir();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => {
      window.removeEventListener("scroll", aoRolar);
      if (pedido) cancelAnimationFrame(pedido);
    };
  }, []);
  return null;
}
