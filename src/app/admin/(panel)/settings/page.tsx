import { PasswordCard } from "@/components/admin/PasswordCard";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/admin/auth";
import type { Settings } from "@/lib/types";

export default async function AdminSettings() {
  const { sb } = await requireAdmin();
  const { data, error } = await sb.from("website_settings").select("*").eq("id", 1).single();
  if (error) throw new Error(error.message);
  return (
    <>
      <SettingsForm settings={data as Settings} />
      <PasswordCard />
    </>
  );
}
