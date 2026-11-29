import { supabaseBrowser } from "@/lib/supabase/client";

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function uploadAvatar(
  userId: string,
  file: File,
): Promise<string> {
  const ext = EXT_BY_MIME[file.type];
  if (!ext) throw new Error("Unsupported image type");

  const path = `${userId}/avatar-${Date.now()}.${ext}`;
  const { error } = await supabaseBrowser.storage
    .from("avatars")
    .upload(path, file, { cacheControl: "3600", contentType: file.type });

  if (error) throw error;

  return supabaseBrowser.storage.from("avatars").getPublicUrl(path).data
    .publicUrl;
}
