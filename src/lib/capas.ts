// Capas do perfil (08/12/2026): o fundo do cartão do jogador em /perfil e /jogador/[id].
// As 6 primeiras são feitas só com CSS (gradientes): não pesam nada e não usam arte de terceiros.
// Capas com arte (imagem) vão em public/capas/<id>.webp, de preferência 1600x500, e entram aqui com `imagem`.
// Upload de capa própria fica para depois (precisa de moderação).
import type { CSSProperties } from "react";

export type Capa = {
  id: string;
  nome: string;
  /** Fundo feito em CSS (capas sem imagem) */
  estilo?: CSSProperties;
  /** Caminho da arte em public/ (capas com imagem) */
  imagem?: string;
};

export const CAPAS: Capa[] = [
  {
    id: "grade-cyber",
    nome: "Grade Cyber",
    estilo: {
      backgroundColor: "#06110b",
      backgroundImage: [
        "radial-gradient(ellipse 70% 60% at 70% 110%, rgba(0,255,136,0.45), transparent 70%)",
        "linear-gradient(rgba(0,255,136,0.22) 1px, transparent 1px)",
        "linear-gradient(90deg, rgba(0,255,136,0.22) 1px, transparent 1px)",
      ].join(","),
      backgroundSize: "100% 100%, 36px 36px, 36px 36px",
    },
  },
  {
    id: "ceu-estrelado",
    nome: "Céu Estrelado",
    estilo: {
      backgroundColor: "#070a1a",
      backgroundImage: [
        "radial-gradient(1.5px 1.5px at 20px 30px, #fff, transparent)",
        "radial-gradient(1px 1px at 90px 70px, #cfe9ff, transparent)",
        "radial-gradient(2px 2px at 150px 20px, #7dffc0, transparent)",
        "radial-gradient(1px 1px at 60px 110px, #fff, transparent)",
        "radial-gradient(ellipse 60% 80% at 80% 20%, rgba(90,80,200,0.45), transparent 70%)",
        "linear-gradient(180deg, #0b1030, #070a1a)",
      ].join(","),
      backgroundSize: "180px 140px, 180px 140px, 180px 140px, 180px 140px, 100% 100%, 100% 100%",
    },
  },
  {
    id: "aurora",
    nome: "Aurora Verde",
    estilo: {
      backgroundColor: "#04100c",
      backgroundImage: [
        "radial-gradient(ellipse 50% 70% at 85% 30%, rgba(0,255,136,0.5), transparent 70%)",
        "radial-gradient(ellipse 40% 60% at 60% 0%, rgba(0,200,255,0.35), transparent 70%)",
        "radial-gradient(ellipse 45% 70% at 100% 90%, rgba(150,90,255,0.35), transparent 70%)",
      ].join(","),
    },
  },
  {
    id: "por-do-sol",
    nome: "Pôr do Sol Synth",
    estilo: {
      backgroundColor: "#12061a",
      backgroundImage: [
        "repeating-linear-gradient(180deg, transparent 0 10px, #12061a 10px 14px)",
        "radial-gradient(circle at 78% 95%, #ffd166 0, #ff5fa2 22%, transparent 42%)",
        "linear-gradient(180deg, #12061a 0%, #3a0f4a 60%, #6b1d5c 100%)",
      ].join(","),
      backgroundSize: "100% 40%, 100% 100%, 100% 100%",
      backgroundPosition: "bottom, center, center",
      backgroundRepeat: "no-repeat",
    },
  },
  {
    id: "floresta-elfica",
    nome: "Floresta Élfica",
    estilo: {
      backgroundColor: "#03110a",
      backgroundImage: [
        "radial-gradient(circle 3px at 30% 40%, rgba(125,255,192,0.9), transparent)",
        "radial-gradient(circle 2px at 70% 25%, rgba(125,255,192,0.8), transparent)",
        "radial-gradient(circle 2px at 85% 65%, rgba(255,209,102,0.8), transparent)",
        "repeating-linear-gradient(90deg, rgba(0,0,0,0.55) 0 14px, transparent 14px 60px, rgba(0,0,0,0.4) 60px 70px, transparent 70px 130px)",
        "radial-gradient(ellipse 80% 90% at 80% 10%, rgba(30,160,90,0.6), transparent 70%)",
        "linear-gradient(180deg, #0b2a19, #03110a)",
      ].join(","),
      backgroundSize: "220px 160px, 220px 160px, 220px 160px, 100% 100%, 100% 100%, 100% 100%",
    },
  },
  {
    id: "circuito",
    nome: "Circuito",
    estilo: {
      backgroundColor: "#050d09",
      backgroundImage: [
        "radial-gradient(circle 3px at 12px 12px, rgba(0,255,136,0.7), transparent)",
        "linear-gradient(90deg, transparent 11px, rgba(0,255,136,0.25) 11px 13px, transparent 13px)",
        "linear-gradient(transparent 11px, rgba(0,255,136,0.18) 11px 13px, transparent 13px)",
        "radial-gradient(ellipse 60% 80% at 90% 50%, rgba(0,255,136,0.25), transparent 70%)",
      ].join(","),
      backgroundSize: "48px 48px, 48px 96px, 96px 48px, 100% 100%",
    },
  },
];

export function capaPorId(id: string | null | undefined): Capa | null {
  return CAPAS.find((c) => c.id === id) ?? null;
}

/** Posições aceitas para capas com imagem (background-position). */
export const POSICOES_CAPA = ["center", "top", "bottom"] as const;
