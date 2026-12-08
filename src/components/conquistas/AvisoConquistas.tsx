"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { minhasConquistasPendentes, resgatarConquista, resgatarTodas, type ConquistaPendente } from "@/app/acoes/conquistas";
import Janela from "@/components/ui/Janela";
import Medalha from "@/components/conquistas/Medalha";
import { authClient } from "@/lib/auth-client";
import { avisarPendentes, CONFERIR_CONQUISTAS, janelaOcupada, marcarJanela } from "@/lib/janelas";

// Janela "Conquista desbloqueada!" (04/12/2026). Aparece quando uma conquista nova é liberada,
// com "Receber agora" (o XP entra na conta) e "Depois" (o XP fica esperando em /conquistas).
// Várias de uma vez aparecem uma depois da outra; mais de 3 de uma vez viram uma janela só,
// para quem já tinha muitas não precisar fechar dezenas de janelas.
// As que já apareceram ficam anotadas neste aparelho (localStorage), para não repetir.

const MAXIMO_EM_SEQUENCIA = 3;

const ESTRELAS = [
  [-80, -40], [80, -45], [-95, 20], [95, 15], [-50, 75], [55, 78], [0, -95], [-25, 92],
] as const;

const estiloPrimario =
  "inline-flex h-12 items-center justify-center rounded-xl bg-neon px-6 text-[15px] font-extrabold text-neon-escuro shadow-[0_0_24px_rgba(0,255,136,0.35)] transition hover:scale-[1.03] hover:bg-neon-claro active:scale-[0.97] disabled:opacity-60";
const estiloSecundario =
  "inline-flex h-12 items-center justify-center rounded-xl border border-borda-forte px-6 text-[15px] font-bold text-texto transition hover:border-neon hover:text-neon";

const chaveVistas = (userId: string) => `otakuverso:conquistas-vistas:${userId}`;

function lerVistas(userId: string): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(chaveVistas(userId)) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function guardarVistas(userId: string, ids: string[]) {
  try {
    localStorage.setItem(chaveVistas(userId), JSON.stringify(ids));
  } catch {
    /* sem localStorage: as janelas podem repetir, sem problema */
  }
}

export default function AvisoConquistas() {
  const router = useRouter();
  const caminho = usePathname();
  const { data: sessao } = authClient.useSession();
  const userId = sessao?.user.id;

  const [fila, setFila] = useState<ConquistaPendente[]>([]);
  const [muitas, setMuitas] = useState<ConquistaPendente[] | null>(null);
  const [mostrando, setMostrando] = useState(false);
  const [recebendo, setRecebendo] = useState(false);
  const [ganho, setGanho] = useState<number | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const conferindo = useRef(false);

  const conferir = useCallback(async () => {
    if (!userId || conferindo.current) return;
    conferindo.current = true;
    try {
      const r = await minhasConquistasPendentes().catch(() => null);
      if (!r || r.userId !== userId) return;
      avisarPendentes(r.pendentes.length);
      const vistas = lerVistas(userId);
      const novas = r.pendentes.filter((p) => !vistas.includes(p.id));
      // Guarda só as que ainda estão pendentes (as recebidas saem, a lista não cresce para sempre)
      const aindaPendentes = new Set(r.pendentes.map((p) => p.id));
      guardarVistas(userId, [...vistas.filter((id) => aindaPendentes.has(id)), ...novas.map((p) => p.id)]);
      if (novas.length === 0) return;
      if (novas.length > MAXIMO_EM_SEQUENCIA) setMuitas((m) => [...(m ?? []), ...novas]);
      else setFila((f) => [...f, ...novas.filter((n) => !f.some((x) => x.id === n.id))]);
    } finally {
      conferindo.current = false;
    }
  }, [userId]);

  // Confere ao entrar (com um respiro, para o "Bem-vindo de volta" aparecer antes), ao mudar de página
  // e quando alguma tela avisa que algo mudou (salvou na lista, favoritou...).
  useEffect(() => {
    if (!userId) return;
    const t = setTimeout(conferir, 1500);
    return () => clearTimeout(t);
  }, [userId, caminho, conferir]);

  useEffect(() => {
    const aoConferir = () => void conferir();
    window.addEventListener(CONFERIR_CONQUISTAS, aoConferir);
    return () => window.removeEventListener(CONFERIR_CONQUISTAS, aoConferir);
  }, [conferir]);

  // Trocou de conta (ou saiu): limpa a fila da conta anterior
  const [dono, setDono] = useState(userId);
  if (dono !== userId) {
    setDono(userId);
    setFila([]);
    setMuitas(null);
  }

  // Espera a vez: só abre quando nenhuma outra janela está na tela
  const temAlgo = fila.length > 0 || (muitas?.length ?? 0) > 0;
  useEffect(() => {
    if (!temAlgo || mostrando) return;
    const tentar = () => {
      if (janelaOcupada()) return false;
      marcarJanela(true);
      setMostrando(true);
      return true;
    };
    if (tentar()) return;
    const i = setInterval(() => tentar() && clearInterval(i), 1000);
    return () => clearInterval(i);
  }, [temAlgo, mostrando]);

  function proxima() {
    setErro(null);
    setGanho(null);
    setRecebendo(false);
    if (muitas) setMuitas(null);
    else setFila((f) => f.slice(1));
    const restam = muitas ? fila.length : fila.length - 1;
    if (restam <= 0) {
      setMostrando(false);
      marcarJanela(false);
    }
  }

  async function receber() {
    setErro(null);
    setRecebendo(true);
    const r = muitas ? await resgatarTodas().catch(() => null) : await resgatarConquista(fila[0].id).catch(() => null);
    if (!r || !r.ok) {
      setRecebendo(false);
      setErro(r && !r.ok ? r.erro : "Não deu certo agora. O XP continua esperando em Conquistas.");
      return;
    }
    if (muitas) setFila([]); // "Receber todas" já recebeu as da fila também
    setGanho(r.xp);
    router.refresh();
    // Mostra o "+XP" subindo e passa para a próxima; confere de novo (o XP pode liberar um nível)
    setTimeout(() => {
      if (muitas) {
        setMuitas(null);
        setGanho(null);
        setRecebendo(false);
        setMostrando(false);
        marcarJanela(false);
      } else proxima();
      void conferir();
    }, 1500);
  }

  const atual = muitas ? null : fila[0];
  const aberta = mostrando && (Boolean(atual) || Boolean(muitas));
  const totalXp = muitas?.reduce((a, c) => a + c.xp, 0) ?? 0;

  return (
    <Janela aberta={aberta} aoFechar={recebendo ? () => {} : proxima} rotulo="conquista-titulo">
      <div className="relative grid h-[150px] w-[150px] place-items-center">
        <span aria-hidden="true" className="raios-conquista absolute inset-[-30px] rounded-full" />
        {ESTRELAS.map(([x, y], i) => (
          <span
            key={`${atual?.id ?? "muitas"}-${i}`}
            aria-hidden="true"
            className="estrela-explodir absolute text-lg text-neon"
            style={{ ["--x" as string]: `${x}px`, ["--y" as string]: `${y}px`, animationDelay: `${0.25 + i * 0.04}s` }}
          >
            ✦
          </span>
        ))}
        {/* Antes das medalhas (08/12/2026): quadrado neon com o emoji (atual.emblema) */}
        {atual ? (
          <Medalha key={atual.id} icone={atual.icone} nivel={atual.nivel} tamanho={104} className="anim-emblema" />
        ) : (
          <span key="muitas" className="anim-emblema relative grid h-[104px] w-[104px] place-items-center rounded-3xl border-2 border-neon bg-neon/15 text-6xl">
            🏆
          </span>
        )}
        {ganho !== null && ganho > 0 && (
          <span className="anim-xp-subir absolute -top-2 font-display text-4xl tracking-[0.04em] text-neon [text-shadow:0_0_14px_#00ff88]">
            +{ganho} XP
          </span>
        )}
      </div>

      <p className="text-xs font-extrabold tracking-[0.14em] text-neon">
        {muitas ? "CONQUISTAS DESBLOQUEADAS!" : "CONQUISTA DESBLOQUEADA!"}
        {!muitas && fila.length > 1 && <span className="text-apagado"> · mais {fila.length - 1}</span>}
      </p>

      {atual && (
        <>
          <h2 id="conquista-titulo" className="font-display text-[40px] leading-none tracking-[0.04em]">
            {atual.nome}
          </h2>
          <p className="text-sm leading-relaxed text-texto-2">{atual.descricao}</p>
          <p className="rounded-full border border-neon/50 bg-neon/10 px-4 py-1 text-sm font-extrabold text-neon">Recompensa: +{atual.xp} XP</p>
        </>
      )}

      {muitas && (
        <>
          <h2 id="conquista-titulo" className="font-display text-[40px] leading-none tracking-[0.04em]">
            {muitas.length} conquistas de uma vez!
          </h2>
          <p className="flex flex-wrap items-center justify-center gap-1.5" aria-label={muitas.map((c) => c.nome).join(", ")}>
            {muitas.slice(0, 10).map((c) => (
              <Medalha key={c.id} icone={c.icone} nivel={c.nivel} tamanho={34} enfeites={false} />
            ))}
            {muitas.length > 10 ? <span className="text-2xl"> …</span> : null}
          </p>
          <p className="text-sm leading-relaxed text-texto-2">
            Você mandou bem! Receba tudo agora ou veja uma por uma em{" "}
            <Link href="/conquistas" onClick={proxima} className="font-bold text-neon underline">
              Conquistas
            </Link>
            .
          </p>
          <p className="rounded-full border border-neon/50 bg-neon/10 px-4 py-1 text-sm font-extrabold text-neon">Recompensa: +{totalXp} XP</p>
        </>
      )}

      {erro && (
        <p role="alert" className="text-sm font-bold text-red-300">
          {erro}
        </p>
      )}

      <div className="mt-1 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
        <button type="button" onClick={receber} disabled={recebendo} className={estiloPrimario} autoFocus>
          {ganho !== null ? "Recebido! ✓" : recebendo ? "Recebendo…" : muitas ? "Receber todas agora" : "Receber agora"}
        </button>
        <button type="button" onClick={proxima} disabled={recebendo} className={estiloSecundario}>
          Depois
        </button>
      </div>
    </Janela>
  );
}
