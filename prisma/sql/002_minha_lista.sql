-- OtakuVerso · 002 · Minha Lista (04/12/2026)
-- Rodar no Supabase: SQL Editor > New query > colar > Run. Gerado com "prisma migrate diff".

CREATE TABLE "lista_item" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "mediaId" INTEGER NOT NULL,
    "tipo" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "capa" TEXT NOT NULL,
    "formato" TEXT,
    "total" INTEGER,
    "status" TEXT NOT NULL,
    "nota" INTEGER,
    "progresso" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "lista_item_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "lista_item_userId_tipo_idx" ON "lista_item"("userId", "tipo");
CREATE UNIQUE INDEX "lista_item_userId_mediaId_key" ON "lista_item"("userId", "mediaId");

ALTER TABLE "lista_item" ADD CONSTRAINT "lista_item_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Segurança: bloqueia o acesso pela chave pública do Supabase (o site entra como dono do banco).
ALTER TABLE "lista_item" ENABLE ROW LEVEL SECURITY;
