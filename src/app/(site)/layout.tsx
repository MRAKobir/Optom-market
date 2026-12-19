import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ShopProvider } from "@/components/ShopProvider";
import { getCategories, getSettings } from "@/lib/data";
import { dictionaries } from "@/lib/i18n";

// Public pages are cached and rebuilt in the background at most hourly.
// Saving anything in the admin panel refreshes them immediately.
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const name = s.business_name || "Optom Market";
  const description = s.hero_text_uz || dictionaries.uz.hero.lead;
  return {
    title: { default: `${name} — ${dictionaries.uz.footer.tagline}`, template: `%s — ${name}` },
    description,
    openGraph: { siteName: name, type: "website", description },
  };
}

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  return (
    <ShopProvider settings={settings} categories={categories}>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </ShopProvider>
  );
}
