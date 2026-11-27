import { createServerFn } from "@tanstack/react-start";

export const getPublicGalleryImages = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("get_public_gallery");
  if (error) throw new Error("Could not load gallery photos.");
  if (!data?.length) return [];

  const { data: signed, error: signedError } = await supabaseAdmin.storage
    .from("gallery")
    .createSignedUrls(data.map((image) => image.path), 60 * 60 * 12);
  if (signedError || !signed || signed.length !== data.length) {
    throw new Error("Could not load gallery photos.");
  }

  return data.map((image, index) => {
    const signedUrl = signed[index]?.signedUrl;
    if (!signedUrl) throw new Error("Could not load gallery photos.");
    return { ...image, url: signedUrl };
  });
});