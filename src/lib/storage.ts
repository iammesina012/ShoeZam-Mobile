import { getSupabaseClient } from "@/lib/supabase";
import type { PictureFile } from "@/types";

// Uploads a picture file as it is to a public storage bucket and returns its web address.
// Only admins may upload (see supabase/products.sql and supabase/brands.sql).
export async function uploadImage(
  bucket: "products" | "brands" | "banners",
  picture: PictureFile,
) {
  const client = getSupabaseClient();
  const extension = picture.mimeType.split("/")[1].replace("jpeg", "jpg");
  // a new name each time, so a picture that is still used somewhere is never replaced.
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;

  const pictureData = Uint8Array.from(atob(picture.base64), (character) =>
    character.charCodeAt(0),
  );

  const { error } = await client.storage
    .from(bucket)
    .upload(path, pictureData, { contentType: picture.mimeType });

  if (error) throw error;

  return client.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}
