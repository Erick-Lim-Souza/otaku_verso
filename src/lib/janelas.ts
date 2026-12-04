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
