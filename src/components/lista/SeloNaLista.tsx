"use client";

import { useEffect, useSyncExternalStore } from "react";
import { authClient } from "@/lib/auth-client";
import { COR_STATUS, nomeStatus } from "@/lib/lista";

// Selo "está na sua lista" (05/12/2026): marca as obras que a pessoa logada já tem na Minha Lista.
// As páginas continuam iguais para todo mundo; a lista é pedida uma vez só pelo navegador
// e todos os selos da página leem a mesma cópia.

/** Disparado depois de salvar ou remover uma obra da lista (o selo se atualiza na hora). */
export const LISTA_MUDOU = "otakuverso:lista-mudou";

type Obras = Record<number, [string, string]>;
const VAZIA: Obras = {};
let obras: Obras = VAZIA;
let dono: string | null = null; // de quem é a lista carregada
const ouvintes = new Set<() => void>();

function avisar() {
  for (const o of ouvintes) o();
}

async function carregar(userId: string) {
  dono = userId;
  try {
    const r = await fetch("/api/lista/minha", { cache: "no-store" });
    const json = r.ok ? ((await r.json()) as { obras: Obras }) : { obras: VAZIA };
    if (dono !== userId) return; // trocou de conta no meio do caminho
    obras = json.obras ?? VAZIA;
  } catch {
    if (dono === userId) obras = VAZIA;
  }
  avisar();
}

function inscrever(fn: () => void) {
  ouvintes.add(fn);
  const recarregar = () => dono && carregar(dono);
  if (ouvintes.size === 1) window.addEventListener(LISTA_MUDOU, recarregar);
  return () => {
    ouvintes.delete(fn);
    if (ouvintes.size === 0) window.removeEventListener(LISTA_MUDOU, recarregar);
  };
}

/** Chame depois de salvar ou remover da lista. */
export function avisarListaMudou() {
  window.dispatchEvent(new Event(LISTA_MUDOU));
}

function useStatusNaLista(mediaId: number): [string, string] | null {
  const { data } = authClient.useSession();
  const userId = data?.user.id ?? null;
  useEffect(() => {
    if (userId && dono !== userId) carregar(userId);
    if (!userId && dono) {
      dono = null;
      obras = VAZIA;
      avisar();
    }
  }, [userId]);
  const lista = useSyncExternalStore(inscrever, () => obras, () => VAZIA);
  return userId ? (lista[mediaId] ?? null) : null;
}

/** Selo no canto de baixo da capa (cartões de obra). */
export default function SeloNaLista({ mediaId, className = "absolute bottom-2 left-2" }: { mediaId: number; className?: string }) {
  const item = useStatusNaLista(mediaId);
  if (!item) return null;
  const [status, tipo] = item;
  return (
    <span
      title="Está na sua lista"
      className={`${className} max-w-[calc(100%-1rem)] truncate rounded-md px-2 py-0.5 text-[11px] font-extrabold shadow-[0_2px_8px_rgba(0,0,0,0.45)] ${COR_STATUS[status] ?? "bg-neon text-neon-escuro"}`}
    >
      ✓ {nomeStatus(status, tipo)}
    </span>
  );
}
