// Selo "Moderador" ao lado do nome (08/12/2026): nos comentários, nos perfis e nos amigos.
export default function SeloModerador({ grande = false }: { grande?: boolean }) {
  return (
    <span
      title="Moderador do OtakuVerso"
      className={`inline-flex shrink-0 items-center gap-1 rounded-md border border-estrela/60 bg-estrela/15 font-extrabold tracking-[0.06em] text-estrela ${
        grande ? "px-2 py-1 text-xs" : "px-1.5 py-0.5 text-[10px]"
      }`}
    >
      🛡️ MODERADOR
    </span>
  );
}
