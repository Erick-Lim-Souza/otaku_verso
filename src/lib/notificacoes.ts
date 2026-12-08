// Notificações (08/12/2026): tipos e textos usados pelo servidor e pela tela.
// Primeira versão: só no site (sino). E-mail e celular ficam para depois.

export type TipoNotificacao = "AMIZADE_PEDIDO" | "AMIZADE_ACEITA" | "CONQUISTA" | "MODERACAO";

export type PreferenciasNotificacao = {
  amizadePedido: boolean;
  amizadeAceita: boolean;
  conquista: boolean;
  moderacao: boolean;
};

export const PREFERENCIAS_PADRAO: PreferenciasNotificacao = {
  amizadePedido: true,
  amizadeAceita: true,
  conquista: true,
  moderacao: true,
};

/** Qual opção das Configurações liga ou desliga cada tipo. */
export const CAMPO_DO_TIPO: Record<TipoNotificacao, keyof PreferenciasNotificacao> = {
  AMIZADE_PEDIDO: "amizadePedido",
  AMIZADE_ACEITA: "amizadeAceita",
  CONQUISTA: "conquista",
  MODERACAO: "moderacao",
};

/** Opções mostradas na aba Notificações das Configurações. */
export const OPCOES_NOTIFICACAO: { campo: keyof PreferenciasNotificacao; rotulo: string; ajuda: string }[] = [
  { campo: "amizadePedido", rotulo: "Pedidos de amizade", ajuda: "Quando alguém quiser ser seu amigo." },
  { campo: "amizadeAceita", rotulo: "Amizade aceita", ajuda: "Quando aceitarem o seu pedido de amizade." },
  { campo: "conquista", rotulo: "Conquistas liberadas", ajuda: "Quando você liberar uma conquista com XP para receber." },
  { campo: "moderacao", rotulo: "Moderação", ajuda: "Quando um comentário seu for removido pela moderação." },
];

export type NotificacaoTela = {
  id: string;
  tipo: string;
  texto: string;
  link: string | null;
  lida: boolean;
  createdAt: string; // ISO
};

/** Evento do navegador: algo mudou, o sino confere de novo. */
export const NOTIFICACOES_MUDARAM = "otakuverso:notificacoes-mudaram";
