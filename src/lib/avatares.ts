// Avatares originais do OtakuVerso (04/12/2026): desenhos próprios em public/avatares,
// um por raça do "Crie seu jogador". Nenhum é cópia de personagem existente.
export const AVATARES = [
  { id: "slime", nome: "Slime" },
  { id: "pessoa-fera", nome: "Pessoa-fera" },
  { id: "ciborgue", nome: "Ciborgue" },
  { id: "dragao", nome: "Dragão" },
  { id: "elfo", nome: "Elfo" },
  { id: "demonio", nome: "Demônio" },
  { id: "fada", nome: "Fada" },
  { id: "vampiro", nome: "Vampiro" },
  { id: "alienigena", nome: "Alienígena" },
  { id: "espirito", nome: "Espírito" },
] as const;

export type IdAvatar = (typeof AVATARES)[number]["id"];

/** Endereço salvo no campo "image" da conta quando a pessoa escolhe um avatar do site. */
export const urlDoAvatar = (id: IdAvatar) => `/avatares/${id}.svg`;

/** true se a foto é um dos avatares do site (e não uma foto enviada). */
export const ehAvatarDoSite = (foto: string | null | undefined) =>
  !!foto && AVATARES.some((a) => foto === urlDoAvatar(a.id));
