import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { isSupabaseConfigured } from "../supabase/env";
import { serverClient } from "../supabase/server";

/**
 * Verifies the signed-in user against public.admin_users on the server.
 * getUser() re-validates the session with Supabase Auth, so a forged or
 * expired cookie never passes. Returns null for visitors and non-admins.
 */
export const getAdmin = cache(async () => {
  if (!isSupabaseConfigured) return null;
  const sb = await serverClient();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return null;
  const { data } = await sb.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
  return data ? { sb, user } : null;
});

/** For admin pages: sends anyone who is not an administrator to the login page. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
