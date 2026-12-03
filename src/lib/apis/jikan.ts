// Cliente da Jikan (API não oficial do MyAnimeList, pública e sem chave).
// Documentação: https://docs.api.jikan.moe — limite: 3 pedidos por segundo e 60 por minuto.
//
// Reaproveitado do OtakuVerso antigo (src/lib/jikan.ts):
//  - intervalo mínimo entre pedidos (~3 por segundo);
//  - novas tentativas com espera crescente (1 s, 2 s) para 429, 503 e 504.
// Diferenças: aqui roda no servidor, com cache do Next (1 hora) em vez do sessionStorage,
// a fila é uma corrente de promessas (dois pedidos ao mesmo tempo não "furam" o intervalo)
// e há tempo limite, para a página não travar se a Jikan estiver fora do ar.

const JIKAN_URL = "https://api.jikan.moe/v4";
const TEMPO_LIMITE_MS = 6000; // se a Jikan não responder em 6 s, desistimos
const INTERVALO_MS = 334; // ~3 pedidos por segundo
const TENTATIVAS = 3;
const ESPERA_BASE_MS = 1000;
const STATUS_REPETIR = [429, 503, 504];

export type NoticiaJikan = {
  mal_id: number;
  url: string;
  title: string;
  date: string | null;
  author_username: string | null;
  images?: { jpg?: { image_url?: string | null } };
  excerpt: string | null;
};

export type EpisodioJikan = {
  mal_id: number;
  title: string | null;
  title_japanese: string | null;
  aired: string | null;
  filler: boolean;
  recap: boolean;
};

/** A Jikan não respondeu (fora do ar, lenta ou bloqueada). */
export class JikanForaDoAr extends Error {}

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------- fila ----------

let fila: Promise<unknown> = Promise.resolve();
let ultimoPedido = 0;

/** Garante o intervalo mínimo entre pedidos, mesmo quando vários chegam juntos. */
function naFila<T>(tarefa: () => Promise<T>): Promise<T> {
  const vez = fila.then(async () => {
    const falta = INTERVALO_MS - (Date.now() - ultimoPedido);
    if (falta > 0) await esperar(falta);
    ultimoPedido = Date.now();
  });
  fila = vez.catch(() => undefined);
  return vez.then(tarefa);
}

/** GET na Jikan com fila, cache de 1 hora, tempo limite e novas tentativas. Devolve null se não existir (404). */
async function jikanGet<T>(caminho: string): Promise<T | null> {
  for (let tentativa = 1; tentativa <= TENTATIVAS; tentativa++) {
    let resposta: Response;
    try {
      resposta = await naFila(() =>
        fetch(`${JIKAN_URL}${caminho}`, {
          headers: { Accept: "application/json" },
          next: { revalidate: 3600 },
          signal: AbortSignal.timeout(TEMPO_LIMITE_MS),
        }),
      );
    } catch (erro) {
      throw new JikanForaDoAr(`Jikan não respondeu: ${String(erro)}`);
    }

    if (STATUS_REPETIR.includes(resposta.status)) {
      if (tentativa === TENTATIVAS) throw new JikanForaDoAr(`Jikan respondeu ${resposta.status}`);
      await esperar(ESPERA_BASE_MS * 2 ** (tentativa - 1)); // 1 s, 2 s
      continue;
    }
    if (resposta.status === 404) return null;
    if (resposta.status >= 500) throw new JikanForaDoAr(`Jikan respondeu ${resposta.status}`);
    if (!resposta.ok) return null;
    return (await resposta.json()) as T;
  }
  return null;
}

// ---------- endpoints ----------

/** Notícias do MyAnimeList sobre um anime (pelo id do MAL). */
export async function noticiasDoAnime(idMal: number): Promise<NoticiaJikan[]> {
  const json = await jikanGet<{ data?: NoticiaJikan[] }>(`/anime/${idMal}/news`);
  return Array.isArray(json?.data) ? json.data : [];
}

/** Episódios de um anime (pelo id do MAL). A Jikan devolve até 100 por página. */
export async function episodiosDoAnime(idMal: number): Promise<EpisodioJikan[]> {
  const json = await jikanGet<{ data?: EpisodioJikan[] }>(`/anime/${idMal}/episodes`);
  return Array.isArray(json?.data) ? json.data : [];
}

/**
 * Busca as notícias de vários animes. A fila cuida do intervalo entre pedidos.
 * Se a Jikan estiver fora do ar, para no primeiro erro (não espera os outros).
 */
export async function noticiasDeVarios(idsMal: number[]): Promise<Map<number, NoticiaJikan[]>> {
  const resultado = new Map<number, NoticiaJikan[]>();
  for (const id of idsMal) {
    resultado.set(id, await noticiasDoAnime(id));
  }
  return resultado;
}
