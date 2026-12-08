import Link from "next/link";
import { ABAS_CONFIG, type AbaConfig } from "@/lib/abas-configuracoes";

// Menu das abas das Configurações (08/12/2026): na lateral no computador e no topo, com rolagem, no celular.
export default function AbasConfiguracoes({ atual }: { atual: AbaConfig }) {
  return (
    <nav aria-label="Seções das configurações" className="md:sticky md:top-28 md:w-60 md:shrink-0">
      <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-col md:gap-1 md:overflow-visible md:px-0">
        {ABAS_CONFIG.map((a) => {
          const ativa = a.id === atual;
          return (
            <li key={a.id} className="shrink-0">
              <Link
                href={a.id === "perfil" ? "/configuracoes" : `/configuracoes?aba=${a.id}`}
                aria-current={ativa ? "page" : undefined}
                className={`block whitespace-nowrap rounded-xl border px-4 py-2.5 text-sm transition md:whitespace-normal ${
                  ativa
                    ? "border-neon bg-neon/10 font-extrabold text-neon"
                    : "border-borda font-bold text-suave hover:border-neon hover:text-neon md:border-transparent"
                }`}
              >
                {a.rotulo}
                <span className="hidden text-xs font-normal text-apagado md:block">{a.descricao}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
