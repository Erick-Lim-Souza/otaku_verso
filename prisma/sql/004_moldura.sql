-- OtakuVerso · 004 · Moldura do avatar (04/12/2026)
-- Rodar no Supabase: SQL Editor > New query > colar > Run. RODAR ANTES do deploy deste código:
-- sem a coluna, o login quebra (o site passa a ler "moldura" da conta).
-- A tabela "user" já tem RLS ligado (001), então não precisa de nada além da coluna.

ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "moldura" TEXT;
