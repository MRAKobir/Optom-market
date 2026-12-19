import { Categories } from "@/components/Categories";
import { Contact } from "@/components/Contact";
import { FeaturedProducts } from "@/components/FeaturedProducts";
import { Hero } from "@/components/Hero";
import { Intro } from "@/components/Intro";
import { MediaShowcase } from "@/components/Media";
import { Promo } from "@/components/Promo";
import { Store } from "@/components/Store";
import { WhyUs } from "@/components/WhyUs";
import { getGallery, getProducts, getPromotions, getVideos } from "@/lib/data";
import { mediaUrl } from "@/lib/media";
import { mainImage } from "@/lib/types";

export const revalidate = 3600;

export default async function Home() {
  const [products, gallery, videos, promotions] = await Promise.all([
    getProducts(),
    getGallery(),
    getVideos(),
    getPromotions(),
  ]);

  // Featured first, then newest — the homepage shows at most 8 cards,
  // each using its small thumbnail, never the full-size originals.
  const featured = [...products].sort((a, b) => Number(b.is_featured) - Number(a.is_featured)).slice(0, 8);

  // Per-category product count and a cover photo (first product with a photo).
  const counts: Record<string, number> = {};
  const covers: Record<string, string> = {};
  for (const p of products) {
    if (!p.category_id) continue;
    counts[p.category_id] = (counts[p.category_id] ?? 0) + 1;
    const img = mainImage(p);
    if (img && !covers[p.category_id]) {
      covers[p.category_id] = mediaUrl(img.thumb_path)!;
    }
  }

  return (
    <>
      <Hero featured={featured} gallery={gallery} />
      <Intro productCount={products.length} photoCount={gallery.length} />
      <Categories covers={covers} counts={counts} />
      <FeaturedProducts products={featured} />
      <Promo promo={promotions[0]} count={promotions.length} />
      <WhyUs />
      <MediaShowcase photos={gallery} videos={videos} />
      <Store photo={gallery.find((g) => g.width > g.height) ?? gallery[0]} />
      <Contact />
    </>
  );
}
