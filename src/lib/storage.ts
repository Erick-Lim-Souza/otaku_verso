// Fotos de perfil no Supabase Storage (bucket público "avatares"). Só roda no servidor:
// usa a chave secreta (SUPABASE_SERVICE_ROLE_KEY), que nunca vai para o navegador.
import { createClient } from "@supabase/supabase-js";

export const BUCKET_AVATARES = "avatares";
export const TAMANHO_MAX_FOTO = 2 * 1024 * 1024; // 2 MB
export const TIPOS_FOTO: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export const storageConfigurado = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

function cliente() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Confere pelos primeiros bytes se o arquivo é mesmo JPG, PNG ou WEBP (não confia só no nome). */
export function tipoReal(bytes: Uint8Array): string | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  const riff = String.fromCharCode(...bytes.slice(0, 4));
  const webp = String.fromCharCode(...bytes.slice(8, 12));
  if (riff === "RIFF" && webp === "WEBP") return "image/webp";
  return null;
}

/** Envia a foto e devolve o endereço público. */
export async function enviarFoto(userId: string, bytes: Uint8Array, tipo: string): Promise<string> {
  const caminho = `${userId}/${Date.now()}.${TIPOS_FOTO[tipo]}`;
  const sb = cliente();
  const { error } = await sb.storage.from(BUCKET_AVATARES).upload(caminho, bytes, { contentType: tipo, upsert: false });
  if (error) throw error;
  return sb.storage.from(BUCKET_AVATARES).getPublicUrl(caminho).data.publicUrl;
}

/** Apaga uma foto antiga, se ela for do nosso bucket e da própria pessoa. */
export async function apagarFoto(userId: string, url: string | null | undefined) {
  if (!url) return;
  const marca = `/storage/v1/object/public/${BUCKET_AVATARES}/`;
  const i = url.indexOf(marca);
  if (i < 0) return;
  const caminho = decodeURIComponent(url.slice(i + marca.length));
  if (!caminho.startsWith(`${userId}/`)) return;
  const { error } = await cliente().storage.from(BUCKET_AVATARES).remove([caminho]);
  if (error) console.error("Falha ao apagar a foto antiga:", error);
}
