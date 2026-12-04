import Image from "next/image";
import { emblemaDaClasse } from "@/lib/jogador";

// Avatar do jogador: a foto de perfil, ou o emblema da classe quando não há foto.
export default function Avatar({
  foto,
  classe,
  tamanho,
  className = "",
}: {
  foto?: string | null;
  classe?: string | null;
  tamanho: number;
  className?: string;
}) {
  return (
    <span
      className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-neon/10 ${className}`}
      style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.5 }}
      aria-hidden="true"
    >
      {foto ? <Image src={foto} alt="" fill sizes={`${tamanho}px`} className="object-cover" /> : emblemaDaClasse(classe)}
    </span>
  );
}
