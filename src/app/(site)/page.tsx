import { Categories } from "@/components/Categories";
import { Contact } from "@/components/Contact";
import { HomeSections } from "@/components/HomeSections";
import { Hero } from "@/components/Hero";
import { Intro } from "@/components/Intro";
import { MediaShowcase } from "@/components/Media";
import { Promo } from "@/components/Promo";
import { Store } from "@/components/Store";
import { WhyUs } from "@/components/WhyUs";
import { getCategories, getGallery, getProducts, getPromotions, getVideos } from "@/lib/data";
import { mediaUrl } from "@/lib/media";
import { categoryTree, departments, mainImage, type ProductWithImages } from "@/lib/types";

export const revalidate = 3600;

const PER_SECTION = 5;
const byHomeOrder = (a: ProductWithImages, b: ProductWithImages) => a.home_order - b.home_order || b.created_at.localeCompare(a.created_at);

export default async function Home() {
  const [products, categories, gallery, videos, promotions] = await Promise.all([
    getProducts(),
    getCategories(),
    getGallery(),
    getVideos(),
    getPromotions(),
  ]);

  // Everything below is computed on the server; only the few products each
  // section shows (thumbnails only) are sent to the browser.
  const newArrivals = products.filter((p) => p.is_new).slice(0, 8);
  const featured = products.filter((p) => p.is_featured).sort(byHomeOrder).slice(0, 8);

  const counts: Record<string, number> = {};
  const covers: Record<string, string> = {};
  const sections = departments(categories).flatMap((dept) => {
    const ids = new Set(categoryTree(categories, dept.id));
    const inDept = products.filter((p) => p.category_id && ids.has(p.category_id));
    counts[dept.id] = inDept.length;
    const cover = inDept.map(mainImage).find(Boolean);
    if (cover) covers[dept.id] = mediaUrl(cover.thumb_path)!;
    // The owner's picks; until they pick any, the newest products stand in.
    const picked = inDept.filter((p) => p.show_on_home).sort(byHomeOrder);
    const shown = (picked.length ? picked : inDept).slice(0, picked.length ? PER_SECTION : 4);
    return shown.length ? [{ category: dept, products: shown }] : [];
  });

  const heroTiles = featured.length ? featured : newArrivals.length ? newArrivals : products.slice(0, 4);

  return (
    <>
      <Hero featured={heroTiles} gallery={gallery} />
      <Intro productCount={products.length} photoCount={gallery.length} />
      <Categories covers={covers} counts={counts} />
      <HomeSections newArrivals={newArrivals} sections={sections} featured={featured} />
      <Promo promo={promotions[0]} count={promotions.length} />
      <WhyUs />
      <MediaShowcase photos={gallery} videos={videos} />
      <Store photo={gallery.find((g) => g.width > g.height) ?? gallery[0]} />
      <Contact />
    </>
  );
}
