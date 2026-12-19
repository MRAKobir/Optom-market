import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/admin/auth";

// Every page below this layout is rendered per request for a verified
// administrator; nothing here is cached or prerendered.
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const { sb, user } = await requireAdmin();
  const { data } = await sb.from("website_settings").select("business_name").eq("id", 1).maybeSingle();
  return (
    <AdminShell email={user.email ?? ""} businessName={data?.business_name || "Optom Market"}>
      {children}
    </AdminShell>
  );
}
