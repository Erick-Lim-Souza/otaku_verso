// "há 5 minutos", "ontem", "há 2 meses"... (04/12/2026). Usado nos comentários e na Comunidade.
const tempo = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });

export function haQuanto(iso: string, agora = Date.now()) {
  const passos: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "second"],
    [60, "minute"],
    [24, "hour"],
    [30, "day"],
    [12, "month"],
  ];
  let valor = (new Date(iso).getTime() - agora) / 1000;
  for (const [limite, unidade] of passos) {
    if (Math.abs(valor) < limite) return tempo.format(Math.round(valor), unidade);
    valor /= limite;
  }
  return tempo.format(Math.round(valor), "year");
}
