import type { Metadata } from "next";
import { ContactView } from "@/components/Pages";
import { dictionaries } from "@/lib/i18n";

export const revalidate = 3600;
export const metadata: Metadata = { title: dictionaries.uz.contact.page };

export default function ContactPage() {
  return <ContactView />;
}
