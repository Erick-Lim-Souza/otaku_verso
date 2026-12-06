"use client";

import { useSyncExternalStore } from "react";

// Frases da página 404 (06/12/2026): uma sorteada a cada visita. Para trocar ou acrescentar, é só editar a lista.
const FRASES = [
  { titulo: "Perdido na galáxia!", texto: "Essa página foi abduzida. Nossas naves vasculharam o multiverso inteiro e só acharam poeira estelar." },
  { titulo: "Houston, temos um 404", texto: "A página que você procurava saiu de órbita e não deixou nem um bilhete." },
  { titulo: "Vazio absoluto", texto: "No espaço ninguém ouve você gritar... e ninguém encontra essa página também." },
  { titulo: "Rota errada, capitão!", texto: "Parece que você pegou emprestada a bússola do Zoro. Essa página não existe." },
  { titulo: "Isekai fracassado", texto: "Você foi transportado para outro mundo, mas esqueceram de construir esse mundo." },
  { titulo: "Página em hiato", texto: "Essa página sumiu igual àquele mangá que você espera o próximo capítulo há anos." },
];

// Sorteada uma vez por carregamento; no servidor vai sempre a primeira (e o navegador troca logo depois).
let sorteada = -1;
function indice() {
  if (sorteada < 0) sorteada = Math.floor(Math.random() * FRASES.length);
  return sorteada;
}
const nadaMuda = () => () => {};

export default function FrasePerdido() {
  const i = useSyncExternalStore(nadaMuda, indice, () => 0);
  const f = FRASES[i];
  return (
    <>
      <h1 className="font-display text-4xl tracking-[0.03em] md:text-5xl">{f.titulo}</h1>
      <p className="mx-auto mt-3 max-w-[520px] text-texto-2">{f.texto}</p>
    </>
  );
}
