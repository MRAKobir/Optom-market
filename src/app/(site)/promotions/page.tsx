import type { Metadata } from "next";
import { PromotionsView } from "@/components/Pages";
import { getPromotions } from "@/lib/data";
import { dictionaries } from "@/lib/i18n";

export const revalidate = 3600;
export const metadata: Metadata = { title: dictionaries.uz.promo.title };

export default async function PromotionsPage() {
  return <PromotionsView promotions={await getPromotions()} />;
}
