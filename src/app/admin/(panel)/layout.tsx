import { AdminShell } from "@/components/admin/AdminShell";
import { StorageBanner } from "@/components/admin/StorageMeter";
import { requireAdmin } from "@/lib/admin/auth";
import { getUsage } from "@/lib/admin/usage";

// Every page below this layout is rendered per request for a verified
// administrator; nothing here is cached or prerendered.
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const { sb, user } = await requireAdmin();
  const [{ data }, usage] = await Promise.all([
    sb.from("website_settings").select("business_name").eq("id", 1).maybeSingle(),
    getUsage(sb),
  ]);
  return (
    <AdminShell email={user.email ?? ""} businessName={data?.business_name || "Optom Market"}>
      {usage && <StorageBanner percent={usage.percent} />}
      {children}
    </AdminShell>
  );
}
