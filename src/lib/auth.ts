// Só roda no servidor (importado apenas por páginas do servidor e pela rota /api/auth).
import { headers } from "next/headers";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { bancoConfigurado, prisma } from "./db";

// Login do OtakuVerso (Better Auth): e-mail e senha, sessão em cookie.
// Os campos do jogador ficam na tabela "user" (veja prisma/schema.prisma).
export const auth = betterAuth({
  appName: "OtakuVerso",
  // Sem BETTER_AUTH_SECRET o Better Auth dá erro ao iniciar em produção (ex.: na Vercel antes
  // do Supabase). O valor provisório nunca é usado: sem a chave, bancoConfigurado é false e
  // a rota /api/auth e as páginas de conta não chegam a usar o login.
  secret: process.env.BETTER_AUTH_SECRET || "provisorio-sem-banco-configurado",
  // Em desenvolvimento, aceita login também quando o site é aberto pelo IP da rede (ex.: celular).
  trustedOrigins:
    process.env.NODE_ENV === "production" ? [] : ["http://localhost:3000", "http://192.168.1.101:3000"],
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true, // entra direto depois de criar a conta
  },
  user: {
    additionalFields: {
      universo: { type: "string", required: false },
      raca: { type: "string", required: false },
      classe: { type: "string", required: false },
      genero: { type: "string", required: false },
      nascimento: { type: "string", required: false },
      xp: { type: "number", required: false, defaultValue: 0, input: false }, // o usuário não pode mudar o próprio XP
      mostrarAdulto: { type: "boolean", required: false, defaultValue: false },
      idiomaTitulos: { type: "string", required: false, defaultValue: "romaji" },
      // Moldura do avatar: salva só pela ação do servidor, que confere a lista (input: false)
      moldura: { type: "string", required: false, input: false },
    },
    deleteUser: { enabled: true }, // "Excluir conta" nas configurações (pede a senha)
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 dias
    updateAge: 60 * 60 * 24, // renova uma vez por dia
  },
  plugins: [nextCookies()],
});

export type Sessao = typeof auth.$Infer.Session;

/** Sessão do usuário logado nas páginas do servidor; null se não houver login ou banco. */
export async function sessaoAtual(): Promise<Sessao | null> {
  // Lê os cabeçalhos sempre (mesmo sem banco), para as páginas de conta nunca virarem
  // páginas estáticas no build. Antes, sem banco, /cadastro e /configuracoes saíam estáticas.
  const cabecalhos = await headers();
  if (!bancoConfigurado) return null;
  try {
    // return await auth.api.getSession({ headers: await headers() });
    return await auth.api.getSession({ headers: cabecalhos });
  } catch (erro) {
    console.error("Falha ao ler a sessão:", erro);
    return null;
  }
}
