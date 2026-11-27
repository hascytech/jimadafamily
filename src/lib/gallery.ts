import { queryOptions } from "@tanstack/react-query";
import { getPublicGalleryImages } from "@/lib/gallery.functions";

export type GalleryImage = {
  id: string;
  path: string;
  caption: string | null;
  sort_order: number;
  url: string;
};

export async function fetchGallery(): Promise<GalleryImage[]> {
  return (await getPublicGalleryImages()) as GalleryImage[];
}

export const galleryQuery = queryOptions({ queryKey: ["gallery"], queryFn: fetchGallery });
