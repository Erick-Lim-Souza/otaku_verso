// Avatares originais do OtakuVerso. Desde 08/12/2026: 20 ilustrações em WebP (public/avatares),
// uma versão masculina e uma feminina para cada raça do "Crie seu jogador".
// Versão anterior (04/12/2026): 10 desenhos em SVG, um por raça, em /avatares/<raca>.svg.
// Os SVG antigos continuam na pasta para quem já tinha escolhido um não ficar com a foto quebrada.
// export const AVATARES = [
//   { id: "slime", nome: "Slime" }, { id: "pessoa-fera", nome: "Pessoa-fera" }, { id: "ciborgue", nome: "Ciborgue" },
//   { id: "dragao", nome: "Dragão" }, { id: "elfo", nome: "Elfo" }, { id: "demonio", nome: "Demônio" },
//   { id: "fada", nome: "Fada" }, { id: "vampiro", nome: "Vampiro" }, { id: "alienigena", nome: "Alienígena" },
//   { id: "espirito", nome: "Espírito" },
// ] as const;
// export const urlDoAvatar = (id: IdAvatar) => `/avatares/${id}.svg`;

export const RACAS_AVATAR = [
  { raca: "slime", nome: "Slime" },
  { raca: "pessoa-fera", nome: "Pessoa-fera" },
  { raca: "ciborgue", nome: "Ciborgue" },
  { raca: "dragao", nome: "Dragão" },
  { raca: "elfo", nome: "Elfo" },
  { raca: "demonio", nome: "Demônio" },
  { raca: "fada", nome: "Fada" },
  { raca: "vampiro", nome: "Vampiro" },
  { raca: "alienigena", nome: "Alienígena" },
  { raca: "espirito", nome: "Espírito" },
] as const;

export const VERSOES_AVATAR = [
  { versao: "masc", nome: "Masculino" },
  { versao: "fem", nome: "Feminino" },
] as const;

type Raca = (typeof RACAS_AVATAR)[number]["raca"];
type Versao = (typeof VERSOES_AVATAR)[number]["versao"];
export type IdAvatar = `${Raca}-${Versao}`;

/** Os 20 avatares: id "slime-masc", "slime-fem" e assim por diante. */
export const AVATARES = RACAS_AVATAR.flatMap((r) =>
  VERSOES_AVATAR.map((v) => ({
    id: `${r.raca}-${v.versao}` as IdAvatar,
    raca: r.raca,
    nome: `${r.nome} (${v.nome})`,
    versao: v.nome,
  })),
);

/** Endereço salvo no campo "image" da conta quando a pessoa escolhe um avatar do site. */
export const urlDoAvatar = (id: IdAvatar) => `/avatares/${id}.webp`;

/** true se o id é um dos 20 avatares (o servidor só aceita estes). */
export const avatarValido = (id: string): id is IdAvatar => AVATARES.some((a) => a.id === id);

/** true se a foto é um dos avatares do site (novos em WebP ou os SVG antigos) e não uma foto enviada. */
export const ehAvatarDoSite = (foto: string | null | undefined) =>
  !!foto &&
  (AVATARES.some((a) => foto === urlDoAvatar(a.id)) || RACAS_AVATAR.some((r) => foto === `/avatares/${r.raca}.svg`));
