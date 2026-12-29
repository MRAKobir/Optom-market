import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ShopProvider } from "@/components/ShopProvider";
import { getCategories, getSettings } from "@/lib/data";
import { dictionaries } from "@/lib/i18n";
import { mediaUrl } from "@/lib/media";
import { SITE_URL } from "@/lib/site";

// Public pages are cached and rebuilt in the background at most hourly.
// Saving anything in the admin panel refreshes them immediately.
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const name = s.business_name || "Optom Market";
  const description = s.hero_text_uz || dictionaries.uz.hero.lead;
  return {
    metadataBase: new URL(SITE_URL),
    // Each page names its own address, so copies elsewhere are not preferred.
    alternates: { canonical: "./" },
    // Proves ownership to Google Search Console (public by design). Keep it: removing it ends the access.
    verification: { google: "UaZhWjvzr9zyBEOdY_SOLoKcmgOAgohNSdg2_IVdu7o" },
    title: { default: `${name} — ${dictionaries.uz.footer.tagline}`, template: `%s — ${name}` },
    description,
    openGraph: { siteName: name, type: "website", description, images: [s.market1_image_path ? mediaUrl(s.market1_image_path)! : "/images/market-perfumery.jpg"] },
  };
}

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  // The shop's own details in the form search engines read; empty fields are left out.
  const name = settings.business_name || "Optom Market";
  // The admin's Google Maps link carries the shop's position: …/@41.23,69.27,19z
  const at = settings.maps_url?.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  const shop = {
    "@type": "Store",
    name,
    url: SITE_URL,
    image: mediaUrl(settings.market1_image_path) ?? `${SITE_URL}/images/market-perfumery.jpg`,
    telephone: settings.phone || undefined,
    address: settings.address_uz ? { "@type": "PostalAddress", streetAddress: settings.address_uz, addressLocality: "Toshkent", addressCountry: "UZ" } : undefined,
    geo: at ? { "@type": "GeoCoordinates", latitude: Number(at[1]), longitude: Number(at[2]) } : undefined,
    hasMap: settings.maps_url || undefined,
    sameAs: [settings.telegram_url, settings.instagram_url].filter(Boolean),
  };
  const facts = { "@context": "https://schema.org", "@graph": [{ "@type": "WebSite", name, url: `${SITE_URL}/`, inLanguage: ["uz", "ru"] }, shop] };
  return (
    <ShopProvider settings={settings} categories={categories}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(facts).replace(/</g, "\\u003c") }} />
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </ShopProvider>
  );
}
