// Conquistas: leituras no servidor (04/12/2026). Junta tudo o que as 100 conquistas precisam.
// As tabelas novas do SQL 006 (conquistas recebidas, favoritos, comentários, amizades) são lidas
// com try/catch: se o SQL ainda não rodou, contam como 0 e o resto do site continua funcionando.
import { bancoConfigurado, prisma } from "./db";
import { avaliarConquistas, ESTATISTICAS_VAZIAS, type Estatisticas } from "./conquistas";
import { calcularXp, type TipoLista } from "./lista";

async function seguro<T>(fn: () => Promise<T>, padrao: T): Promise<T> {
  try {
    return await fn();
  } catch {
    return padrao;
  }
}

export type DadosConquistas = {
  estatisticas: Estatisticas;
  /** id da conquista → XP recebido */
  resgatadas: Record<string, number>;
  /** XP só da lista (sem as conquistas) */
  xpLista: number;
};

export async function dadosDeConquistas(userId: string): Promise<DadosConquistas> {
  if (!bancoConfigurado) return { estatisticas: ESTATISTICAS_VAZIAS, resgatadas: {}, xpLista: 0 };

  const [itens, user, publico, recebidas, favoritos, comEstrelas, comentarios, amigos] = await Promise.all([
    prisma.itemLista.findMany({ where: { userId }, select: { tipo: true, status: true, nota: true, progresso: true } }),
    prisma.user.findUnique({ where: { id: userId }, select: { createdAt: true, image: true, moldura: true, raca: true, classe: true, universo: true } }),
    seguro(() => prisma.perfilPublico.count({ where: { userId } }), 0),
    seguro(() => prisma.conquistaResgatada.findMany({ where: { userId }, select: { conquistaId: true, xp: true } }), []),
    seguro(() => prisma.personagemFavorito.count({ where: { userId, favorito: true } }), 0),
    seguro(() => prisma.personagemFavorito.count({ where: { userId, nota: { not: null } } }), 0),
    seguro(() => prisma.comentario.count({ where: { userId, oculto: false } }), 0),
    seguro(() => prisma.amizade.count({ where: { status: "ACEITA", OR: [{ deId: userId }, { paraId: userId }] } }), 0),
  ]);

  const porTipo: Record<TipoLista, number> = { ANIME: 0, MANGA: 0, NOVEL: 0 };
  let completos = 0;
  let comNota = 0;
  let notaDez = 0;
  let planejados = 0;
  let episodios = 0;
  let capitulos = 0;
  for (const i of itens) {
    porTipo[i.tipo as TipoLista] = (porTipo[i.tipo as TipoLista] ?? 0) + 1;
    if (i.status === "COMPLETO") completos++;
    if (i.status === "PLANEJADO") planejados++;
    if (i.nota !== null) comNota++;
    if (i.nota === 10) notaDez++;
    if (i.tipo === "ANIME") episodios += i.progresso;
    else capitulos += i.progresso;
  }
  const total = itens.length;
  const xpLista = calcularXp({ total, completos, comNota });
  const resgatadas: Record<string, number> = {};
  for (const r of recebidas) resgatadas[r.conquistaId] = r.xp;
  const xpConquistas = recebidas.reduce((a, r) => a + r.xp, 0);

  const estatisticas: Estatisticas = {
    total,
    completos,
    comNota,
    xp: xpLista + xpConquistas,
    porTipo,
    episodios,
    capitulos,
    planejados,
    notaDez,
    perfilCompleto: Boolean(user?.raca && user?.classe && user?.universo),
    temFoto: Boolean(user?.image),
    temMoldura: Boolean(user?.moldura),
    perfilPublico: publico > 0,
    diasDeConta: user ? Math.floor((Date.now() - user.createdAt.getTime()) / 86_400_000) : 0,
    favoritos,
    personagensComNota: comEstrelas,
    comentarios,
    amigos,
  };
  return { estatisticas, resgatadas, xpLista };
}

/** Conquistas avaliadas de um jogador, já marcando as que tiveram o XP recebido. */
export async function conquistasDoJogador(userId: string) {
  const d = await dadosDeConquistas(userId);
  return { ...d, conquistas: avaliarConquistas(d.estatisticas, Object.keys(d.resgatadas)) };
}
