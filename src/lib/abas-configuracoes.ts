// Abas da tela de Configurações (08/12/2026). Cada aba tem o próprio link: /configuracoes?aba=notificacoes

// antes: export type AbaConfig = "perfil" | "jogador" | "conteudo" | "notificacoes" | "seguranca";
export type AbaConfig = "perfil" | "vitrine" | "jogador" | "conteudo" | "notificacoes" | "seguranca";

export const ABAS_CONFIG: { id: AbaConfig; rotulo: string; descricao: string }[] = [
  { id: "perfil", rotulo: "Perfil", descricao: "Foto, moldura, nick e perfil público" },
  { id: "vitrine", rotulo: "Vitrine", descricao: "Capa, Top 5 obras e conquistas em destaque" }, // 08/12/2026
  { id: "jogador", rotulo: "Jogador", descricao: "Universo, raça, classe e gênero" },
  { id: "conteudo", rotulo: "Conteúdo", descricao: "Obras +18 e idioma dos títulos" },
  { id: "notificacoes", rotulo: "Notificações", descricao: "O que aparece no sino" },
  { id: "seguranca", rotulo: "Conta e segurança", descricao: "E-mail, senha e excluir conta" },
];

/** Lê a aba da URL; qualquer valor desconhecido abre "perfil". */
export function lerAba(v: string | string[] | undefined): AbaConfig {
  const s = Array.isArray(v) ? v[0] : v;
  return ABAS_CONFIG.some((a) => a.id === s) ? (s as AbaConfig) : "perfil";
}
