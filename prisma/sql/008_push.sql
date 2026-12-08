-- OtakuVerso · 008 · Notificações no aparelho (Web Push) (08/12/2026)
-- Rodar no Supabase: SQL Editor > New query > colar > Run. Pode rodar mais de uma vez sem problema.
-- Só cria uma tabela nova: se faltar, só o push falha; o resto do site continua funcionando.

-- Um aparelho (navegador ou app instalado) que aceitou receber notificações.
CREATE TABLE IF NOT EXISTS "push_inscricao" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "endpoint" TEXT NOT NULL,
    "p256dh" TEXT NOT NULL,
    "auth" TEXT NOT NULL,
    "aparelho" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "push_inscricao_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "push_inscricao_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "push_inscricao_endpoint_key" ON "push_inscricao"("endpoint");
CREATE INDEX IF NOT EXISTS "push_inscricao_userId_idx" ON "push_inscricao"("userId");

-- Segurança: bloqueia o acesso pela chave pública do Supabase (o site entra como dono do banco).
ALTER TABLE "push_inscricao" ENABLE ROW LEVEL SECURITY;
