-- OtakuVerso · 007 · Notificações (sino), preferências de notificação e marcação +18 na Minha Lista (08/12/2026)
-- Rodar no Supabase: SQL Editor > New query > colar > Run. RODAR ANTES do deploy deste código.
-- Pode rodar mais de uma vez sem problema (IF NOT EXISTS).

-- Notificações do sino (uma linha por aviso). "chave" evita repetir o mesmo aviso (ex.: conquista:primeira-obra).
CREATE TABLE IF NOT EXISTS "notificacao" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "link" TEXT,
    "chave" TEXT,
    "lida" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "notificacao_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "notificacao_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "notificacao_userId_lida_createdAt_idx" ON "notificacao"("userId", "lida", "createdAt");
CREATE UNIQUE INDEX IF NOT EXISTS "notificacao_userId_chave_key" ON "notificacao"("userId", "chave");

-- O que cada jogador quer receber (sem linha = tudo ligado).
CREATE TABLE IF NOT EXISTS "notificacao_preferencia" (
    "userId" TEXT NOT NULL,
    "amizadePedido" BOOLEAN NOT NULL DEFAULT true,
    "amizadeAceita" BOOLEAN NOT NULL DEFAULT true,
    "conquista" BOOLEAN NOT NULL DEFAULT true,
    "moderacao" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "notificacao_preferencia_pkey" PRIMARY KEY ("userId"),
    CONSTRAINT "notificacao_preferencia_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Minha Lista: marca obras +18 (para o perfil público esconder as capas de quem não pode ver).
-- Obras que já estavam na lista começam como "não +18"; passam a ser marcadas quando forem salvas de novo.
ALTER TABLE "lista_item" ADD COLUMN IF NOT EXISTS "adulto" BOOLEAN NOT NULL DEFAULT false;

-- Segurança: bloqueia o acesso pela chave pública do Supabase (o site entra como dono do banco).
ALTER TABLE "notificacao" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "notificacao_preferencia" ENABLE ROW LEVEL SECURITY;
