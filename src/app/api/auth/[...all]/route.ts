import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";
import { bancoConfigurado } from "@/lib/db";

// Rotas do login (/api/auth/...). Sem banco configurado, responde 503 em vez de quebrar.
const handlers = toNextJsHandler(auth);

function semBanco() {
  return Response.json(
    { code: "BANCO_NAO_CONFIGURADO", message: "O banco de dados ainda não foi configurado." },
    { status: 503 },
  );
}

export async function GET(req: Request) {
  if (bancoConfigurado) return handlers.GET(req);
  // Sem banco, "ninguém logado" (evita um erro 503 no console de todas as páginas)
  if (new URL(req.url).pathname.endsWith("/get-session")) return Response.json(null);
  return semBanco();
}

export async function POST(req: Request) {
  return bancoConfigurado ? handlers.POST(req) : semBanco();
}
