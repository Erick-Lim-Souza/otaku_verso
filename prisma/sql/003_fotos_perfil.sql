-- OtakuVerso · 003 · Fotos de perfil (04/12/2026)
-- Rodar no Supabase: SQL Editor > New query > colar > Run.
-- Cria o "bucket" público "avatares" no Supabase Storage: até 2 MB, só JPG, PNG e WEBP.
-- Qualquer pessoa pode VER as fotos pelo link; só o site (com a chave secreta) pode enviar ou apagar.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('avatares', 'avatares', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;
