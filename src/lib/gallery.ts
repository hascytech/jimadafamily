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
  const { data, error } = await supabase.rpc("get_public_gallery");
  if (error) throw error;
  if (!data.length) return [];
  return data.map((image) => ({
    ...image,
    url: supabase.storage.from("gallery").getPublicUrl(image.path).data.publicUrl,
  })) as GalleryImage[];
}

export const galleryQuery = queryOptions({ queryKey: ["gallery"], queryFn: fetchGallery });
