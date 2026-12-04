-- OtakuVerso · 006 · Conquistas com XP e comunidade (04/12/2026)
-- Rodar no Supabase: SQL Editor > New query > colar > Run. RODAR ANTES do deploy deste código.
-- Só cria tabelas novas (não mexe em "user"): se faltar, o login continua funcionando.

-- XP das conquistas recebidas ("Receber XP")
CREATE TABLE IF NOT EXISTS "conquista_resgatada" (
    "userId" TEXT NOT NULL,
    "conquistaId" TEXT NOT NULL,
    "xp" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "conquista_resgatada_pkey" PRIMARY KEY ("userId", "conquistaId"),
    CONSTRAINT "conquista_resgatada_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Personagens favoritos e nota em estrelas (1 a 5)
CREATE TABLE IF NOT EXISTS "personagem_favorito" (
    "userId" TEXT NOT NULL,
    "personagemId" INTEGER NOT NULL,
    "nome" TEXT NOT NULL,
    "imagem" TEXT NOT NULL,
    "favorito" BOOLEAN NOT NULL DEFAULT false,
    "nota" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "personagem_favorito_pkey" PRIMARY KEY ("userId", "personagemId"),
    CONSTRAINT "personagem_favorito_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "personagem_favorito_personagemId_idx" ON "personagem_favorito"("personagemId");

-- Comentários em obras e personagens
CREATE TABLE IF NOT EXISTS "comentario" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "alvoTipo" TEXT NOT NULL,
    "alvoId" INTEGER NOT NULL,
    "texto" TEXT NOT NULL,
    "spoiler" BOOLEAN NOT NULL DEFAULT false,
    "oculto" BOOLEAN NOT NULL DEFAULT false,
    "revisado" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "comentario_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "comentario_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "comentario_alvoTipo_alvoId_createdAt_idx" ON "comentario"("alvoTipo", "alvoId", "createdAt");
CREATE INDEX IF NOT EXISTS "comentario_userId_createdAt_idx" ON "comentario"("userId", "createdAt");

-- Denúncias de comentários (uma por pessoa por comentário)
CREATE TABLE IF NOT EXISTS "comentario_denuncia" (
    "comentarioId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "comentario_denuncia_pkey" PRIMARY KEY ("comentarioId", "userId"),
    CONSTRAINT "comentario_denuncia_comentarioId_fkey" FOREIGN KEY ("comentarioId") REFERENCES "comentario"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "comentario_denuncia_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Amizades (PENDENTE até aceitar; ACEITA depois)
CREATE TABLE IF NOT EXISTS "amizade" (
    "id" TEXT NOT NULL,
    "deId" TEXT NOT NULL,
    "paraId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDENTE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "amizade_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "amizade_deId_fkey" FOREIGN KEY ("deId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "amizade_paraId_fkey" FOREIGN KEY ("paraId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "amizade_deId_paraId_key" ON "amizade"("deId", "paraId");
CREATE INDEX IF NOT EXISTS "amizade_paraId_status_idx" ON "amizade"("paraId", "status");

-- Segurança: bloqueia o acesso pela chave pública do Supabase (o site entra como dono do banco).
ALTER TABLE "conquista_resgatada" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "personagem_favorito" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "comentario" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "comentario_denuncia" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "amizade" ENABLE ROW LEVEL SECURITY;
