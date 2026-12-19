import type { Metadata } from "next";
import { GalleryView } from "@/components/Pages";
import { getGallery, getVideos } from "@/lib/data";
import { dictionaries } from "@/lib/i18n";

export const revalidate = 3600;
export const metadata: Metadata = { title: dictionaries.uz.media.title };

export default async function GalleryPage() {
  const [photos, videos] = await Promise.all([getGallery(), getVideos()]);
  return <GalleryView photos={photos} videos={videos} />;
}
