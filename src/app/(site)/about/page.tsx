import type { Metadata } from "next";
import { AboutView } from "@/components/Pages";
import { getGallery } from "@/lib/data";
import { dictionaries } from "@/lib/i18n";

export const revalidate = 3600;
export const metadata: Metadata = { title: dictionaries.uz.about.title };

export default async function AboutPage() {
  const gallery = await getGallery();
  return <AboutView photo={gallery.find((g) => g.height >= g.width) ?? gallery[0]} />;
}
