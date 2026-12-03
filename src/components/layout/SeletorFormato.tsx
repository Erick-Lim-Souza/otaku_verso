"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

// Botões Animes / Mangás / Light Novels do topo. Destaca o formato aberto no catálogo.
const formatos = [
  { tipo: "anime", rotulo: "Animes" },
  { tipo: "manga", rotulo: "Mangás" },
  { tipo: "novel", rotulo: "Light Novels" },
];

const base = "rounded-[7px] px-3.5 py-1.5 text-[13px]";
const ativo = `${base} bg-neon font-extrabold text-neon-escuro`;
const inativo = `${base} font-bold text-suave hover:text-neon`;

export function BotoesFormato({ atual }: { atual: string | null }) {
  return (
    <div className="flex gap-1 rounded-[10px] border border-borda bg-painel p-1">
      {formatos.map((f) => (
        <Link key={f.tipo} href={`/explorar?tipo=${f.tipo}`} className={atual === f.tipo ? ativo : inativo}>
          {f.rotulo}
        </Link>
      ))}
    </div>
  );
}

export default function SeletorFormato() {
  const pathname = usePathname();
  const params = useSearchParams();
  let atual: string | null = null;
  if (pathname === "/explorar") atual = params.get("tipo") ?? "anime";
  else if (pathname.startsWith("/anime/")) atual = "anime";
  else if (pathname.startsWith("/manga/")) atual = "manga";
  else if (pathname.startsWith("/novel/")) atual = "novel";
  return <BotoesFormato atual={atual} />;
}
