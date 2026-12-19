import type { Metadata } from "next";
import { AdminProvider } from "@/components/admin/AdminProvider";
import { getAdminLocale } from "@/lib/admin/locale";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  const locale = await getAdminLocale();
  return <AdminProvider locale={locale}>{children}</AdminProvider>;
}
