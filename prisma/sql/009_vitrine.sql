-- OtakuVerso · 009 · Vitrine do perfil: capa, Top 5 obras e conquistas fixadas (08/12/2026)
-- Rodar no Supabase: SQL Editor > New query > colar > Run. Pode rodar mais de uma vez sem problema.
-- Só cria tabelas novas (não mexe em "user"): se faltar, o perfil mostra o visual de antes e o login continua funcionando.

-- Capa do perfil escolhida pelo jogador (lista em src/lib/capas.ts). Sem linha = sem capa.
CREATE TABLE IF NOT EXISTS "perfil_capa" (
    "userId" TEXT NOT NULL,
    "capa" TEXT NOT NULL,
    "posicao" TEXT NOT NULL DEFAULT 'center',
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "perfil_capa_pkey" PRIMARY KEY ("userId"),
    CONSTRAINT "perfil_capa_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Top 5 obras favoritas (anime, mangá e light novel juntos). Título e capa copiados da Minha Lista.
CREATE TABLE IF NOT EXISTS "obra_favorita" (
    "userId" TEXT NOT NULL,
    "posicao" INTEGER NOT NULL,
    "mediaId" INTEGER NOT NULL,
    "tipo" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "capa" TEXT NOT NULL,
    "formato" TEXT,
    "adulto" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "obra_favorita_pkey" PRIMARY KEY ("userId", "posicao"),
    CONSTRAINT "obra_favorita_posicao_check" CHECK ("posicao" BETWEEN 1 AND 5),
    CONSTRAINT "obra_favorita_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "obra_favorita_userId_mediaId_key" ON "obra_favorita"("userId", "mediaId");

-- Até 5 conquistas fixadas na vitrine (ids de src/lib/conquistas.ts).
CREATE TABLE IF NOT EXISTS "conquista_fixada" (
    "userId" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,
    "conquistaId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "conquista_fixada_pkey" PRIMARY KEY ("userId", "ordem"),
    CONSTRAINT "conquista_fixada_ordem_check" CHECK ("ordem" BETWEEN 1 AND 5),
    CONSTRAINT "conquista_fixada_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "conquista_fixada_userId_conquistaId_key" ON "conquista_fixada"("userId", "conquistaId");

-- Segurança: bloqueia o acesso pela chave pública do Supabase (o site entra como dono do banco).
ALTER TABLE "perfil_capa" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "obra_favorita" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "conquista_fixada" ENABLE ROW LEVEL SECURITY;
