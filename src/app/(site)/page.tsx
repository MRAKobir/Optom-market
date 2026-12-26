import { Categories } from "@/components/Categories";
import { Contact } from "@/components/Contact";
import { FilmSection } from "@/components/FilmSection";
import { Hero, type Aisle } from "@/components/Hero";
import { HomeSections } from "@/components/HomeSections";
import { MediaShowcase } from "@/components/Media";
import { Promo } from "@/components/Promo";
import { Store } from "@/components/Store";
import { WhyUs } from "@/components/WhyUs";
import { getCategories, getGallery, getProducts, getPromotions, getVideos } from "@/lib/data";
import { mediaUrl } from "@/lib/media";
import { categoryTree, departments, mainImage, type ProductWithImages } from "@/lib/types";

export const revalidate = 3600;

const PER_SECTION = 5;
const MAX_AISLES = 6;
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
  // section shows are sent to the browser.
  const newArrivals = products.filter((p) => p.is_new).slice(0, 8);
  const featured = products.filter((p) => p.is_featured).sort(byHomeOrder).slice(0, 8);

  const counts: Record<string, number> = {};
  const aisles: Aisle[] = [];
  const sections = departments(categories).flatMap((dept) => {
    const ids = new Set(categoryTree(categories, dept.id));
    const inDept = products.filter((p) => p.category_id && ids.has(p.category_id));
    counts[dept.id] = inDept.length;
    // The owner's picks, in their order; the newest products fill any gap.
    const picked = inDept.filter((p) => p.show_on_home).sort(byHomeOrder);
    const shown = [...picked, ...inDept.filter((p) => !p.show_on_home)].slice(0, PER_SECTION);
    const src = mediaUrl(dept.image_path) ?? mediaUrl(shown.map(mainImage).find(Boolean)?.path ?? null);
    if (src && inDept.length) aisles.push({ category: dept, src, count: inDept.length });
    return shown.length ? [{ category: dept, products: shown }] : [];
  });

  const store = <Store photo={gallery.find((g) => g.width > g.height) ?? gallery[0]} />;
  const hasMedia = gallery.length > 0 || videos.length > 0 || promotions.length > 0;

  return (
    <>
      <Hero aisles={aisles.slice(0, MAX_AISLES)} />
      <FilmSection video={videos[0]} />
      <Categories counts={counts} total={products.length} />
      <HomeSections
        newArrivals={newArrivals}
        sections={sections}
        featured={featured}
        interlude={
          hasMedia ? (
            <>
              <Promo promo={promotions[0]} count={promotions.length} />
              <MediaShowcase photos={gallery} videos={videos.slice(1)} />
            </>
          ) : (
            store
          )
        }
      />
      <WhyUs />
      {hasMedia && store}
      <Contact />
    </>
  );
}
