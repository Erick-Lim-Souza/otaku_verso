// Conquistas: leituras no servidor (04/12/2026). Junta tudo o que as 100 conquistas precisam.
// As tabelas novas do SQL 006 (conquistas recebidas, favoritos, comentários, amizades) são lidas
// com try/catch: se o SQL ainda não rodou, contam como 0 e o resto do site continua funcionando.
import { bancoConfigurado, prisma } from "./db";
import { avaliarConquistas, ESTATISTICAS_VAZIAS, NUMEROS_TIPO_VAZIOS, type Estatisticas, type NumerosDoTipo } from "./conquistas";
import { calcularXp, type TipoLista } from "./lista";
import { ehAvatarDoSite } from "./avatares"; // Fase 2 (08/12/2026)
import { classificacao, minhaPosicao } from "./comunidade-servidor";

/** Formatos da AniList contados como OVA (Fase 2) */
const FORMATOS_OVA = new Set(["OVA", "ONA", "SPECIAL"]);

/** Fase 2 (08/12/2026): números dos comentários (primeiro a comentar, spoilers, obras diferentes). */
async function numerosDeComentarios(userId: string) {
  const meus = await prisma.comentario.findMany({
    where: { userId, oculto: false },
    select: { alvoTipo: true, alvoId: true, spoiler: true, createdAt: true },
  });
  const comentariosSpoiler = meus.filter((c) => c.spoiler).length;
  // Primeiro comentário meu em cada alvo
  const primeiroMeu = new Map<string, number>();
  for (const c of meus) {
    const k = `${c.alvoTipo}:${c.alvoId}`;
    const t = c.createdAt.getTime();
    if (!primeiroMeu.has(k) || t < primeiroMeu.get(k)!) primeiroMeu.set(k, t);
  }
  const obrasComentadas = [...primeiroMeu.keys()].filter((k) => !k.startsWith("PERSONAGEM:")).length;
  let primeiroAComentar = 0;
  if (primeiroMeu.size) {
    const ids = [...new Set(meus.map((c) => c.alvoId))];
    const grupos = await prisma.comentario.groupBy({
      by: ["alvoTipo", "alvoId"],
      where: { alvoId: { in: ids }, oculto: false },
      _min: { createdAt: true },
    });
    for (const g of grupos) {
      const meu = primeiroMeu.get(`${g.alvoTipo}:${g.alvoId}`);
      if (meu !== undefined && g._min.createdAt && g._min.createdAt.getTime() === meu) primeiroAComentar++;
    }
  }
  return { comentariosSpoiler, obrasComentadas, primeiroAComentar };
}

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

  const [itens, user, publico, recebidas, favoritos, comEstrelas, comentarios, amigos, numComentarios, denunciasAceitas, ranking] = await Promise.all([
    // prisma.itemLista.findMany({ where: { userId }, select: { tipo: true, status: true, nota: true, progresso: true } }), // antes da Fase 2
    prisma.itemLista.findMany({ where: { userId }, select: { tipo: true, status: true, nota: true, progresso: true, formato: true, total: true } }),
    prisma.user.findUnique({ where: { id: userId }, select: { createdAt: true, image: true, moldura: true, raca: true, classe: true, universo: true } }),
    seguro(() => prisma.perfilPublico.count({ where: { userId } }), 0),
    seguro(() => prisma.conquistaResgatada.findMany({ where: { userId }, select: { conquistaId: true, xp: true } }), []),
    seguro(() => prisma.personagemFavorito.count({ where: { userId, favorito: true } }), 0),
    seguro(() => prisma.personagemFavorito.count({ where: { userId, nota: { not: null } } }), 0),
    seguro(() => prisma.comentario.count({ where: { userId, oculto: false } }), 0),
    seguro(() => prisma.amizade.count({ where: { status: "ACEITA", OR: [{ deId: userId }, { paraId: userId }] } }), 0),
    // Fase 2 (08/12/2026)
    seguro(() => numerosDeComentarios(userId), { comentariosSpoiler: 0, obrasComentadas: 0, primeiroAComentar: 0 }),
    seguro(() => prisma.comentarioDenuncia.count({ where: { userId, comentario: { oculto: true } } }), 0),
    seguro(async () => minhaPosicao(await classificacao(), userId)?.posicao ?? 0, 0),
  ]);

  const porTipo: Record<TipoLista, number> = { ANIME: 0, MANGA: 0, NOVEL: 0 };
  let completos = 0;
  let comNota = 0;
  let notaDez = 0;
  let planejados = 0;
  let episodios = 0;
  let capitulos = 0;
  // Fase 2 (08/12/2026)
  let ovasCompletos = 0;
  let filmesComNota = 0;
  let obraLonga = false;
  let animesCompletos = 0;
  let animesAbandonados = 0;
  let oneShots = 0;
  let novelsCompletas = 0;
  let novelsIniciadas = 0;
  let capitulosNovel = 0;
  let emAndamento = 0;
  const notasUsadas = new Set<number>();
  // 200 conquistas (08/12/2026): números por tipo e formatos de anime
  const tipos: Record<TipoLista, NumerosDoTipo> = { ANIME: { ...NUMEROS_TIPO_VAZIOS }, MANGA: { ...NUMEROS_TIPO_VAZIOS }, NOVEL: { ...NUMEROS_TIPO_VAZIOS } };
  let tvCompletos = 0;
  let filmesCompletos = 0;
  let tvShortCompletos = 0;
  let onaCompletos = 0;
  let capitulosManga = 0;
  let mangaLonga = false;
  let novelLonga = false;
  for (const i of itens) {
    const t = tipos[i.tipo as TipoLista];
    const tamanho = Math.max(i.total ?? 0, i.progresso);
    if (t) {
      if (i.status === "COMPLETO") {
        t.completos++;
        if (tamanho >= 100) t.longa100 = true;
      }
      if (i.nota !== null) {
        t.comNota++;
        t.somaNotas += i.nota;
        if (i.nota === 10) t.notaDez++;
      }
      if (i.status === "PLANEJADO") t.planejados++;
      if (i.status === "ATUAL") t.emAndamento++;
    }
    if (i.tipo === "ANIME" && i.status === "COMPLETO") {
      if (i.formato === "TV") tvCompletos++;
      if (i.formato === "MOVIE") filmesCompletos++;
      if (i.formato === "TV_SHORT") tvShortCompletos++;
      if (i.formato === "ONA") onaCompletos++;
    }
    if (i.tipo === "MANGA") {
      capitulosManga += i.progresso;
      if (i.status === "COMPLETO" && tamanho > 200) mangaLonga = true;
    }
    if (i.tipo === "NOVEL" && i.status === "COMPLETO" && tamanho > 500) novelLonga = true;
    const formato = i.formato ?? "";
    if (i.nota !== null) notasUsadas.add(i.nota);
    if (i.status === "ATUAL") emAndamento++;
    if (i.tipo === "ANIME") {
      if (i.status === "COMPLETO") {
        animesCompletos++;
        if (FORMATOS_OVA.has(formato)) ovasCompletos++;
        if (Math.max(i.total ?? 0, i.progresso) > 500) obraLonga = true;
      }
      if (i.status === "ABANDONADO") animesAbandonados++;
      if (formato === "MOVIE" && i.nota !== null) filmesComNota++;
    }
    if (formato === "ONE_SHOT") oneShots++;
    if (i.tipo === "NOVEL") {
      if (i.status === "COMPLETO") novelsCompletas++;
      if (i.progresso >= 1) novelsIniciadas++;
      capitulosNovel += i.progresso;
    }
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
    ovasCompletos,
    filmesComNota,
    obraLonga,
    animesCompletos,
    animesAbandonados,
    oneShots,
    novelsCompletas,
    novelsIniciadas,
    capitulosNovel,
    emAndamento,
    notasDiferentes: notasUsadas.size,
    ...numComentarios,
    denunciasAceitas,
    avatarDoSite: ehAvatarDoSite(user?.image),
    posicaoRanking: ranking,
    tipos,
    tvCompletos,
    filmesCompletos,
    tvShortCompletos,
    onaCompletos,
    capitulosManga,
    mangaLonga,
    novelLonga,
    conquistasLiberadas: 0, // calculado em avaliarConquistas
  };
  return { estatisticas, resgatadas, xpLista };
}

/** Conquistas avaliadas de um jogador, já marcando as que tiveram o XP recebido. */
export async function conquistasDoJogador(userId: string) {
  const d = await dadosDeConquistas(userId);
  return { ...d, conquistas: avaliarConquistas(d.estatisticas, Object.keys(d.resgatadas)) };
}
