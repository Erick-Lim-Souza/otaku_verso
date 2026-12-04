"use client";

// Fila simples das janelas automáticas (04/12/2026): só uma por vez.
// Boas-vindas e "Bem-vindo de volta" têm prioridade sobre o convite para instalar o app.
let ocupada = false;

export function janelaOcupada() {
  return ocupada || Boolean(document.querySelector("dialog[open]"));
}

export function marcarJanela(aberta: boolean) {
  ocupada = aberta;
}

/** Marcador que o formulário de Entrar deixa para a janela "Bem-vindo de volta". */
export const RECEM_ENTROU = "otakuverso:recem-entrou";
/** Evento disparado ao sair da conta, com o nick (abre a janela "Volte logo"). */
export const SAIU_DA_CONTA = "otakuverso:saiu";

// Conquistas (04/12/2026)
/** Pede para conferir se alguma conquista nova foi liberada (depois de salvar na lista, favoritar...). */
export const CONFERIR_CONQUISTAS = "otakuverso:conferir-conquistas";
/** Avisa quantas conquistas estão com XP para receber (selo no menu da conta). */
export const CONQUISTAS_PENDENTES = "otakuverso:conquistas-pendentes";

let pendentes = 0;

export function conferirConquistas() {
  window.dispatchEvent(new Event(CONFERIR_CONQUISTAS));
}

export function avisarPendentes(n: number) {
  pendentes = n;
  window.dispatchEvent(new CustomEvent(CONQUISTAS_PENDENTES, { detail: n }));
}

/** Último número avisado (para quem começou a ouvir depois). */
export function ultimoPendentes() {
  return pendentes;
}

/** Pedidos de amizade mudaram (aceitou, recusou): o selo do menu confere de novo (04/12/2026). */
export const PEDIDOS_DE_AMIZADE = "otakuverso:pedidos-amizade";
