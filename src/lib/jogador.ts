// Dados do "jogador" (perfil gamificado). Reaproveitado do onboarding RPG do OtakuVerso antigo
// (src/app/onboarding/page.tsx): raças, classes e gêneros. Universo é novo.
// Nomes genéricos, sem marcas. "Outro" abre um campo de texto livre.

export const OUTRO = "Outro";

export const UNIVERSOS = [
  "Fantasia medieval",
  "Isekai",
  "Ficção científica / espacial",
  "Cyberpunk",
  "Escolar",
  "Sobrenatural",
  "Pós-apocalíptico",
  OUTRO,
];

// Antigo: "Pessoa-Fera (Beastman)", "Morto-Vivo (Undead)" — nomes só em português agora
export const RACAS = [
  "Humano",
  "Elfo",
  "Demônio",
  "Slime",
  "Fada",
  "Pessoa-fera",
  "Ciborgue",
  "Alienígena",
  "Morto-vivo",
  "Espírito",
  "Vampiro",
  "Dragão",
  OUTRO,
];

// Antigo: "Invocador (Summoner)", "Curandeiro (Healer)"
export const CLASSES = [
  "Cavaleiro",
  "Mago",
  "Bruxa",
  "Feiticeiro",
  "Assassino",
  "Arqueiro",
  "Invocador",
  "Curandeiro",
  "Artífice",
  "Pirata espacial",
  OUTRO,
];

// Antigo: "Não-Binário", "Desconhecido / Entidade"
export const GENEROS_JOGADOR = ["Masculino", "Feminino", "Não-binário", "Prefiro não dizer"];

export const IDIOMAS_TITULO = [
  { valor: "romaji", rotulo: "Romaji (ex.: Shingeki no Kyojin)" },
  { valor: "ingles", rotulo: "Inglês (ex.: Attack on Titan)" },
  { valor: "nativo", rotulo: "Japonês (ex.: 進撃の巨人)" },
];

/** Emblema (emoji) da classe, usado como avatar enquanto não há foto de perfil. */
export function emblemaDaClasse(classe: string | null | undefined): string {
  const mapa: Record<string, string> = {
    Cavaleiro: "🛡️",
    Mago: "🔮",
    Bruxa: "🧹",
    Feiticeiro: "✨",
    Assassino: "🗡️",
    Arqueiro: "🏹",
    Invocador: "🌀",
    Curandeiro: "💚",
    Artífice: "⚙️",
    "Pirata espacial": "🚀",
  };
  return (classe && mapa[classe]) || "⭐";
}

/** XP necessário para cada nível: 100, 200, 300... (nível 1 → 2 pede 100 XP). */
export function nivelDoXp(xp: number) {
  let nivel = 1;
  let resto = Math.max(0, Math.floor(xp));
  while (resto >= nivel * 100) {
    resto -= nivel * 100;
    nivel++;
  }
  return { nivel, atual: resto, proximo: nivel * 100 };
}

/** Idade em anos a partir de "AAAA-MM-DD". */
export function idade(nascimento: string | null | undefined, hoje = new Date()): number | null {
  if (!nascimento) return null;
  const d = new Date(nascimento + "T00:00:00");
  if (Number.isNaN(d.getTime())) return null;
  let anos = hoje.getFullYear() - d.getFullYear();
  const m = hoje.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < d.getDate())) anos--;
  return anos;
}

/** Valida o nick: 3 a 20 caracteres, letras, números, _ . - */
export function validarNick(nick: string): string | null {
  const n = nick.trim();
  if (n.length < 3) return "O nick precisa de pelo menos 3 caracteres.";
  if (n.length > 20) return "O nick pode ter no máximo 20 caracteres.";
  if (!/^[\p{L}\p{N}_.-]+$/u.test(n)) return "Use só letras, números, _ . ou - (sem espaços).";
  return null;
}
