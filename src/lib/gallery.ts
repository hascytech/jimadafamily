import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type GalleryImage = {
  id: string;
  path: string;
  caption: string | null;
  sort_order: number;
  url: string;
};

export async function fetchGallery(): Promise<GalleryImage[]> {
  const { data, error } = await supabase
    .from("gallery_images")
    .select("id, path, caption, sort_order")
    .order("sort_order")
    .order("created_at");
  if (error) throw error;
  if (!data.length) return [];
  const { data: signed, error: sErr } = await supabase.storage
    .from("gallery")
    .createSignedUrls(data.map((d) => d.path), 60 * 60 * 12);
  if (sErr) throw sErr;
  return data.map((d, i) => ({ ...d, url: signed?.[i]?.signedUrl ?? "" }));
}

export const galleryQuery = queryOptions({ queryKey: ["gallery"], queryFn: fetchGallery });
