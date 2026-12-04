// Só roda no servidor (importado apenas por páginas do servidor e pela rota /api/auth).
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Conexão única com o banco (Postgres do Supabase) via Prisma 7.
// Em desenvolvimento o Next recarrega os módulos a cada mudança; guardar o cliente no
// globalThis evita abrir uma conexão nova a cada recarga.

/** true quando o .env.local tem o banco e a chave do login. */
export const bancoConfigurado = Boolean(process.env.DATABASE_URL && process.env.BETTER_AUTH_SECRET);

function criarCliente() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter });
}

const global = globalThis as unknown as { prismaOtakuVerso?: PrismaClient };

export const prisma = global.prismaOtakuVerso ?? criarCliente();
if (process.env.NODE_ENV !== "production") global.prismaOtakuVerso = prisma;
