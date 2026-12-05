// Links do menu principal (04/12/2026). Antes ficavam só dentro do Header.tsx;
// agora o menu do celular (MenuCelular) usa a mesma lista.
export const MENU_PRINCIPAL = [
  { href: "/explorar?ordem=populares", label: "Populares" },
  { href: "/explorar?tipo=anime&temporada=atual", label: "Temporada" },
  { href: "/ranking", label: "Ranking" },
  { href: "/galaxias", label: "Galáxias" }, // reaproveitado do OtakuVerso antigo
  { href: "/em-breve", label: "Em breve" },
  { href: "/noticias", label: "Notícias" },
  { href: "/personagens", label: "Personagens" },
  { href: "/comunidade", label: "Comunidade" }, // 04/12/2026: busca de jogadores, Top 100 e comentários recentes
];
