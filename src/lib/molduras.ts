// Molduras animadas do avatar (04/12/2026). A animação de cada uma fica no globals.css
// (classes .moldura-<id>) e os enfeites em src/components/conta/EnfeitesMoldura.tsx.
// "neon" é a padrão (o círculo verde de antes).
// 08/12/2026: 42 molduras em 8 grupos (guias do Erick) e liberação por nível do jogador ou por meta
// (capítulos, obras completas, comentários + notas). Ninguém perde a moldura que já usa: a trava
// só vale na hora de escolher (conferida também no servidor, em src/app/acoes/aparencia.ts).
import type { Estatisticas } from "./conquistas";
import { nivelDoXp } from "./jogador";

// antes (04/12/2026): export const GRUPOS_MOLDURA = ["Clássicas", "Festivas", "Engraçadas"] as const;
export const GRUPOS_MOLDURA = [
  "Clássicas & Elementais",
  "Anime & Otaku",
  "Engraçadas & Gamer",
  "Festivas & Eventos",
  "Isekai & RPG",
  "Mangá & Leitura",
  "Cyberpunk & Sci-Fi",
  "Memes & Reações",
] as const;
export type GrupoMoldura = (typeof GRUPOS_MOLDURA)[number];

/** O que destrava a moldura. Sem requisito = grátis desde o nível 1. */
export type Requisito =
  | { tipo: "nivel"; valor: number }
  | { tipo: "capitulos"; valor: number }
  | { tipo: "completos"; valor: number }
  | { tipo: "interacoes"; valor: number };

type Moldura = { id: string; nome: string; grupo: GrupoMoldura; requisito?: Requisito };

const nivel = (valor: number): Requisito => ({ tipo: "nivel", valor });

export const MOLDURAS = [
  // Clássicas & Elementais
  { id: "neon", nome: "Neon", grupo: "Clássicas & Elementais" },
  { id: "pulsar", nome: "Pulsar", grupo: "Clássicas & Elementais" },
  { id: "orbita", nome: "Órbita", grupo: "Clássicas & Elementais" },
  { id: "fogo", nome: "Fogo Infernal", grupo: "Clássicas & Elementais", requisito: nivel(3) },
  { id: "gelo", nome: "Gelo Glacial", grupo: "Clássicas & Elementais", requisito: nivel(3) },
  { id: "galaxia", nome: "Galáxia Cósmica", grupo: "Clássicas & Elementais", requisito: nivel(5) },
  { id: "tempestade", nome: "Tempestade Elétrica", grupo: "Clássicas & Elementais", requisito: nivel(5) },
  { id: "dourado", nome: "Ouro Prestígio", grupo: "Clássicas & Elementais", requisito: nivel(15) },
  // Anime & Otaku
  { id: "runas", nome: "Runas Élficas", grupo: "Anime & Otaku", requisito: nivel(5) },
  { id: "hud", nome: "Ciborgue / HUD", grupo: "Anime & Otaku", requisito: nivel(8) },
  { id: "vampiro", nome: "Asas do Vampiro", grupo: "Anime & Otaku", requisito: nivel(8) },
  { id: "aura-ki", nome: "Aura de Ki", grupo: "Anime & Otaku", requisito: nivel(12) },
  { id: "dragao", nome: "Dragão Ancestral", grupo: "Anime & Otaku", requisito: nivel(12) },
  // Engraçadas & Gamer
  { id: "gatinho", nome: "Neko Gatinho", grupo: "Engraçadas & Gamer" },
  { id: "slime", nome: "Slime Saltitante", grupo: "Engraçadas & Gamer" },
  { id: "gota", nome: "Gota de suor", grupo: "Engraçadas & Gamer" },
  { id: "coracoes", nome: "Corações Pulsantes", grupo: "Engraçadas & Gamer" },
  { id: "raiva", nome: "Modo Raiva", grupo: "Engraçadas & Gamer", requisito: nivel(3) },
  { id: "rgb", nome: "Gamer RGB", grupo: "Engraçadas & Gamer", requisito: nivel(3) },
  // Festivas & Eventos
  { id: "natal", nome: "Natal Encantado", grupo: "Festivas & Eventos" },
  { id: "ano-novo", nome: "Ano-Novo Festivo", grupo: "Festivas & Eventos" },
  { id: "carnaval", nome: "Carnaval Neon", grupo: "Festivas & Eventos" },
  { id: "halloween", nome: "Halloween Sinistro", grupo: "Festivas & Eventos" },
  { id: "sakura", nome: "Sakura da Primavera", grupo: "Festivas & Eventos" },
  { id: "festa-junina", nome: "Festa junina", grupo: "Festivas & Eventos" },
  { id: "copa", nome: "Copa / Brasil", grupo: "Festivas & Eventos" },
  // Isekai & RPG
  { id: "cristal", nome: "Cristal de Mana", grupo: "Isekai & RPG", requisito: nivel(5) },
  { id: "portal", nome: "Portal Dimensional", grupo: "Isekai & RPG", requisito: nivel(12) },
  { id: "grimorio", nome: "Grimório Arcano", grupo: "Isekai & RPG", requisito: nivel(15) },
  { id: "espadas", nome: "Espadas Rank S", grupo: "Isekai & RPG", requisito: nivel(20) },
  // Mangá & Leitura
  { id: "manga", nome: "Painel de Mangá", grupo: "Mangá & Leitura", requisito: { tipo: "capitulos", valor: 50 } },
  { id: "marca-pagina", nome: "Marca-Página Dourado", grupo: "Mangá & Leitura", requisito: { tipo: "completos", valor: 20 } },
  { id: "sumi-e", nome: "Tinta Sumi-e", grupo: "Mangá & Leitura", requisito: nivel(8) },
  { id: "sistema", nome: "Janela de Sistema", grupo: "Mangá & Leitura", requisito: nivel(15) },
  // Cyberpunk & Sci-Fi
  { id: "codigo", nome: "Chuva de Código", grupo: "Cyberpunk & Sci-Fi", requisito: nivel(8) },
  { id: "reator", nome: "Reator Mecha", grupo: "Cyberpunk & Sci-Fi", requisito: nivel(12) },
  { id: "equalizador", nome: "Ondas Sonoras", grupo: "Cyberpunk & Sci-Fi", requisito: { tipo: "interacoes", valor: 30 } },
  { id: "eclipse", nome: "Buraco Negro", grupo: "Cyberpunk & Sci-Fi", requisito: nivel(30) },
  // Memes & Reações
  { id: "afk", nome: "Modo AFK", grupo: "Memes & Reações" },
  { id: "carregando", nome: "Carregando...", grupo: "Memes & Reações" },
  { id: "confuso", nome: "Modo Confuso", grupo: "Memes & Reações" },
  { id: "oculos", nome: "Óculos Pixel", grupo: "Memes & Reações", requisito: nivel(3) },
] as const satisfies readonly Moldura[];

export type IdMoldura = (typeof MOLDURAS)[number]["id"];
export const MOLDURA_PADRAO: IdMoldura = "neon";

/** Confere o valor salvo; qualquer coisa fora da lista vira a moldura padrão. */
export function molduraValida(id: string | null | undefined): IdMoldura {
  return MOLDURAS.some((m) => m.id === id) ? (id as IdMoldura) : MOLDURA_PADRAO;
}

/** Os números do jogador que destravam molduras. */
export type ProgressoMoldura = { nivel: number; capitulos: number; completos: number; interacoes: number };

export const PROGRESSO_VAZIO: ProgressoMoldura = { nivel: 1, capitulos: 0, completos: 0, interacoes: 0 };

export function progressoDasEstatisticas(e: Estatisticas): ProgressoMoldura {
  return {
    nivel: nivelDoXp(e.xp).nivel,
    capitulos: e.capitulos,
    completos: e.completos,
    interacoes: e.comentarios + e.comNota,
  };
}

/** Diz se a moldura está liberada e, se não estiver, o texto do cadeado ("Nível 8", "12/50 capítulos"). */
export function situacaoMoldura(id: string, p: ProgressoMoldura): { liberada: boolean; falta: string } {
  const m = MOLDURAS.find((x) => x.id === id) as Moldura | undefined;
  const r = m?.requisito;
  if (!r) return { liberada: true, falta: "" };
  switch (r.tipo) {
    case "nivel":
      return { liberada: p.nivel >= r.valor, falta: `Nível ${r.valor}` };
    case "capitulos":
      return { liberada: p.capitulos >= r.valor, falta: `${Math.min(p.capitulos, r.valor)}/${r.valor} capítulos` };
    case "completos":
      return { liberada: p.completos >= r.valor, falta: `${Math.min(p.completos, r.valor)}/${r.valor} obras completas` };
    case "interacoes":
      return { liberada: p.interacoes >= r.valor, falta: `${Math.min(p.interacoes, r.valor)}/${r.valor} comentários e notas` };
  }
}

/** Frase longa para o aviso quando alguém tenta usar uma moldura travada. */
export function comoLiberar(id: string): string {
  const r = (MOLDURAS.find((x) => x.id === id) as Moldura | undefined)?.requisito;
  if (!r) return "";
  if (r.tipo === "nivel") return `Chegue ao nível ${r.valor} para usar esta moldura.`;
  if (r.tipo === "capitulos") return `Marque ${r.valor} capítulos lidos na sua Minha Lista para usar esta moldura.`;
  if (r.tipo === "completos") return `Complete ${r.valor} obras na sua Minha Lista para usar esta moldura.`;
  return `Some ${r.valor} comentários e notas de obras para usar esta moldura.`;
}
