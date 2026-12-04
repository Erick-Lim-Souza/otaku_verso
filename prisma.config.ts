// Configuração do Prisma 7. Lê o .env.local (onde ficam as senhas do banco).
// DIRECT_URL = conexão direta do Supabase, usada para criar/alterar as tabelas (migrations).
import { config } from "dotenv";
import { defineConfig } from "prisma/config";

config({ path: ".env.local" });
config(); // .env, se existir

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // env("DIRECT_URL") dá erro quando a variável não existe; assim o "prisma generate"
  // funciona antes do Supabase estar configurado (as migrations ainda exigem a variável).
  // datasource: { url: env("DIRECT_URL") },
  datasource: { url: process.env.DIRECT_URL ?? "" },
});
