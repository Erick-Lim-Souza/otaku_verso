// Textos do botão Compartilhar (04/12/2026). O link entra no fim (o aparelho ou a cópia juntam os dois).

export function mensagemObra(titulo: string, tipo: "ANIME" | "MANGA" | "NOVEL") {
  const detalhes = tipo === "ANIME" ? "Veja nota, episódios e onde assistir" : "Veja nota, capítulos e onde ler";
  return `Tô de olho em ${titulo} no OtakuVerso! 🪐 ${detalhes}, e monte a sua lista também:`;
}

export function mensagemPersonagem(nome: string) {
  return `Olha ${nome} no OtakuVerso! 🪐 Veja perfil, dubladores e as obras em que aparece, e monte a sua lista também:`;
}
