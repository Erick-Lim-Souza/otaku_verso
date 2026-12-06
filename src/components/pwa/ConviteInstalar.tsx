"use client";

import { useEffect, useState } from "react";
// import { PlanetaAnimado } from "@/components/ui/CarregandoPlaneta"; // antes de 06/12/2026
import LogoOrbita from "@/components/sobre/LogoOrbita";
import Janela from "@/components/ui/Janela";
import { boasVindasVista } from "@/components/layout/BoasVindas";
import { janelaOcupada, marcarJanela, RECEM_ENTROU } from "@/lib/janelas";
import { abertoComoApp, assinarInstalacao, ehIphone, instalarApp, podeInstalarDireto } from "@/lib/pwa";

// Janela "Leve o OtakuVerso no bolso" (04/12/2026). Aparece a partir da 2ª visita, alguns segundos
// depois de abrir o site, só onde dá para instalar e se o app ainda não estiver instalado.
// Fechou? Volta só depois de 7 dias.
const VISITAS = "otakuverso:visitas";
const CONTOU = "otakuverso:visita-contada"; // sessionStorage: conta 1 visita por aba aberta
const DISPENSADO = "otakuverso:instalar-dispensado-ate";
const ESPERA_MS = 6000;
const SETE_DIAS = 7 * 24 * 60 * 60 * 1000;

function contarVisita(): number {
  try {
    let n = Number(localStorage.getItem(VISITAS) || 0);
    if (!sessionStorage.getItem(CONTOU)) {
      n += 1;
      localStorage.setItem(VISITAS, String(n));
      sessionStorage.setItem(CONTOU, "1");
    }
    return n;
  } catch {
    return 0;
  }
}

function podeMostrar() {
  try {
    if (abertoComoApp()) return false;
    if (!podeInstalarDireto() && !ehIphone()) return false;
    if (!boasVindasVista() || sessionStorage.getItem(RECEM_ENTROU)) return false;
    if (Number(localStorage.getItem(DISPENSADO) || 0) > Date.now()) return false;
    return Number(localStorage.getItem(VISITAS) || 0) >= 2;
  } catch {
    return false;
  }
}

export default function ConviteInstalar() {
  const [aberta, setAberta] = useState(false);
  const [iphone, setIphone] = useState(false);
  const [passos, setPassos] = useState(false);

  useEffect(() => {
    contarVisita();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tentar = () => {
      if (timer) return;
      timer = setTimeout(function conferir() {
        timer = undefined; // libera nova tentativa (ex.: quando o Chrome avisar que dá para instalar)
        if (!podeMostrar()) return;
        if (janelaOcupada()) {
          timer = setTimeout(conferir, ESPERA_MS); // outra janela aberta: tenta de novo depois
          return;
        }
        setIphone(!podeInstalarDireto() && ehIphone());
        marcarJanela(true);
        setAberta(true);
      }, ESPERA_MS);
    };
    tentar();
    // O Chrome avisa que dá para instalar um pouco depois de a página abrir
    const parar = assinarInstalacao(tentar);
    return () => {
      parar();
      if (timer) clearTimeout(timer);
    };
  }, []);

  function fechar() {
    try {
      localStorage.setItem(DISPENSADO, String(Date.now() + SETE_DIAS));
    } catch {
      /* sem localStorage: volta na próxima visita */
    }
    marcarJanela(false);
    setAberta(false);
    setPassos(false);
  }

  async function instalar() {
    if (iphone) {
      setPassos(true);
      return;
    }
    await instalarApp();
    fechar();
  }

  return (
    <Janela aberta={aberta} aoFechar={fechar} rotulo="convite-instalar-titulo">
      <div className="anim-pousar relative grid place-items-center">
        {/* antes de 06/12/2026: halo tracejado girando + <PlanetaAnimado tamanho={110} fundo="#111a15" /> */}
        <LogoOrbita tamanho={190} fundo="#111a15" decorativa />
      </div>
      <h2 id="convite-instalar-titulo" className="font-display text-[38px] leading-none tracking-[0.04em]">
        Leve o <span className="text-neon">OtakuVerso</span> no bolso! 🪐
      </h2>
      <p className="text-sm leading-relaxed text-texto-2">
        Instale o app e abra o seu universo otaku com um toque: sem barra do navegador, tela cheia e rapidinho. Sua lista, suas
        conquistas e os lançamentos da temporada sempre à mão.
      </p>
      {passos && (
        <p className="anim-surgir-rapido rounded-2xl border border-neon/40 bg-neon/5 p-4 text-left text-sm leading-relaxed text-texto-2">
          No Safari, toque em <strong className="text-texto">Compartilhar</strong> (o quadrado com a seta para cima) e depois em{" "}
          <strong className="text-texto">Adicionar à Tela de Início</strong>.
        </p>
      )}
      <div className="mt-1 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
        {!passos && (
          <button
            type="button"
            onClick={instalar}
            autoFocus
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-neon px-6 text-[15px] font-extrabold text-neon-escuro shadow-[0_0_24px_rgba(0,255,136,0.35)] transition hover:scale-[1.03] hover:bg-neon-claro active:scale-[0.97]"
          >
            Instalar agora
          </button>
        )}
        <button
          type="button"
          onClick={fechar}
          className="inline-flex h-12 items-center justify-center rounded-xl border border-borda-forte px-6 text-[15px] font-bold text-texto transition hover:border-neon hover:text-neon"
        >
          {passos ? "Entendi" : "Agora não"}
        </button>
      </div>
    </Janela>
  );
}
