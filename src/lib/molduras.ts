// Molduras animadas do avatar (04/12/2026). A animação de cada uma fica no globals.css
// (classes .moldura-<id>). "neon" é a padrão (o círculo verde de antes).
export const GRUPOS_MOLDURA = ["Clássicas", "Festivas", "Engraçadas"] as const;
export type GrupoMoldura = (typeof GRUPOS_MOLDURA)[number];

export const MOLDURAS = [
  { id: "neon", nome: "Neon", grupo: "Clássicas" },
  { id: "pulsar", nome: "Pulsar", grupo: "Clássicas" },
  { id: "orbita", nome: "Órbita", grupo: "Clássicas" },
  { id: "galaxia", nome: "Galáxia", grupo: "Clássicas" },
  { id: "fogo", nome: "Fogo", grupo: "Clássicas" },
  { id: "gelo", nome: "Gelo", grupo: "Clássicas" },
  { id: "dourado", nome: "Dourado", grupo: "Clássicas" },
  { id: "sakura", nome: "Sakura", grupo: "Clássicas" },
  { id: "natal", nome: "Natal", grupo: "Festivas" },
  { id: "ano-novo", nome: "Ano-novo", grupo: "Festivas" },
  { id: "carnaval", nome: "Carnaval", grupo: "Festivas" },
  { id: "halloween", nome: "Halloween", grupo: "Festivas" },
  { id: "festa-junina", nome: "Festa junina", grupo: "Festivas" },
  { id: "copa", nome: "Copa / Brasil", grupo: "Festivas" },
  { id: "gatinho", nome: "Gatinho", grupo: "Engraçadas" },
  { id: "slime", nome: "Slime saltitante", grupo: "Engraçadas" },
  { id: "gota", nome: "Gota de suor", grupo: "Engraçadas" },
  { id: "coracoes", nome: "Coraçõezinhos", grupo: "Engraçadas" },
] as const satisfies readonly { id: string; nome: string; grupo: GrupoMoldura }[];

export type IdMoldura = (typeof MOLDURAS)[number]["id"];
export const MOLDURA_PADRAO: IdMoldura = "neon";

/** Confere o valor salvo; qualquer coisa fora da lista vira a moldura padrão. */
export function molduraValida(id: string | null | undefined): IdMoldura {
  return MOLDURAS.some((m) => m.id === id) ? (id as IdMoldura) : MOLDURA_PADRAO;
}
