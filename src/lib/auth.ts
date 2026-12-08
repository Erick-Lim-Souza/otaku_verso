// Só roda no servidor (importado apenas por páginas do servidor e pela rota /api/auth).
import { headers } from "next/headers";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { bancoConfigurado, prisma } from "./db";
import { after } from "next/server";
import { emailRedefinirSenha, enviarEmail } from "./email";
import { idade } from "./jogador";

// 08/12/2026: regras de idade conferidas no servidor (antes só a tela conferia).
// O mesmo mínimo de src/components/conta/FormCadastro.tsx.
const IDADE_MINIMA_CADASTRO = 13;
const IDADE_ADULTO = 18;

/** Data de nascimento válida para o cadastro (formato AAAA-MM-DD, entre 13 e 120 anos)? */
function nascimentoValido(n: unknown): n is string {
  if (typeof n !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(n)) return false;
  const anos = idade(n);
  return anos !== null && anos >= IDADE_MINIMA_CADASTRO && anos <= 120;
}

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
    // Esqueci minha senha (04/12/2026): o link chega por e-mail (Resend, src/lib/email.ts),
    // vale 1 hora e, ao trocar a senha, as outras sessões abertas saem.
    resetPasswordTokenExpiresIn: 60 * 60,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      const msg = emailRedefinirSenha(user.name, url);
      // after(): o envio roda depois da resposta. Assim a resposta demora o mesmo com ou sem
      // conta, e ninguém descobre pelo tempo se um e-mail está cadastrado.
      after(() => enviarEmail({ para: user.email, ...msg }).catch((e) => console.error("Falha ao enviar o e-mail:", e)));
    },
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
  // 08/12/2026: proteção da opção +18 e da data de nascimento no servidor.
  databaseHooks: {
    user: {
      create: {
        before: async (user, ctx) => {
          // Cadastro pelo site: exige data de nascimento válida (13+) e começa sempre com +18 desligado.
          if (ctx && !nascimentoValido(user.nascimento)) return false;
          return { data: { ...user, mostrarAdulto: false } };
        },
      },
      update: {
        before: async (dados, ctx) => {
          // Só mexe nas mudanças pedidas pela própria pessoa (rota /update-user).
          if (!ctx || ctx.path !== "/update-user") return;
          const atual = ctx.context.session?.user as { nascimento?: string | null } | undefined;
          const novo = { ...dados };
          // A data de nascimento não muda depois do cadastro (só pode ser preenchida se estiver vazia).
          if ("nascimento" in novo) {
            if (atual?.nascimento || !nascimentoValido(novo.nascimento)) delete novo.nascimento;
          }
          // +18 só liga para quem tem 18 anos ou mais.
          const nascimento = (novo.nascimento as string | undefined) ?? atual?.nascimento ?? null;
          if (novo.mostrarAdulto === true && (idade(nascimento) ?? 0) < IDADE_ADULTO) novo.mostrarAdulto = false;
          return { data: novo };
        },
      },
    },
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
