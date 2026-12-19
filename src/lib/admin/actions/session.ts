"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/server";
import { ADMIN_LANG_COOKIE, adminLocales, type AdminLocale } from "../i18n";

export async function logout() {
  const sb = await serverClient();
  await sb.auth.signOut();
  redirect("/admin/login");
}

export async function setAdminLanguage(locale: AdminLocale) {
  if (!adminLocales.includes(locale)) return;
  (await cookies()).set(ADMIN_LANG_COOKIE, locale, { path: "/admin", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
}
