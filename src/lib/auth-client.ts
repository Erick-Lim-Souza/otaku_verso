"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "./auth";

// Cliente do login para os componentes que rodam no navegador (formulários).
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>()],
});

/** Traduz os erros mais comuns do Better Auth para o português. */
export function mensagemDeErro(erro: { code?: string; message?: string; status?: number } | null | undefined): string {
  if (!erro) return "Algo deu errado. Tente de novo.";
  if (erro.status === 503) return "O banco de dados ainda não foi configurado. Volte em breve!";
  const mapa: Record<string, string> = {
    INVALID_EMAIL_OR_PASSWORD: "E-mail ou senha incorretos.",
    USER_ALREADY_EXISTS: "Já existe uma conta com este e-mail.",
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Já existe uma conta com este e-mail.",
    PASSWORD_TOO_SHORT: "A senha precisa de pelo menos 8 caracteres.",
    PASSWORD_TOO_LONG: "A senha é longa demais.",
    INVALID_PASSWORD: "Senha incorreta.",
    INVALID_EMAIL: "E-mail inválido.",
  };
  return (erro.code && mapa[erro.code]) || erro.message || "Algo deu errado. Tente de novo.";
}
