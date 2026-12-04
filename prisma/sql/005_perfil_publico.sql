-- OtakuVerso · 005 · Perfil público (04/12/2026)
-- Rodar no Supabase: SQL Editor > New query > colar > Run. RODAR ANTES do deploy deste código.
-- Uma linha por jogador que deixou o perfil público (chave em Configurações).
-- Tabela separada de "user": se faltar, só o perfil público falha, o login não quebra.

CREATE TABLE IF NOT EXISTS "perfil_publico" (
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "perfil_publico_pkey" PRIMARY KEY ("userId"),
    CONSTRAINT "perfil_publico_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Segurança: bloqueia o acesso pela chave pública do Supabase (o site entra como dono do banco).
ALTER TABLE "perfil_publico" ENABLE ROW LEVEL SECURITY;