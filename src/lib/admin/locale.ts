import "server-only";
import { cookies } from "next/headers";
import { ADMIN_LANG_COOKIE, adminDicts, adminLocales, type AdminLocale } from "./i18n";

export async function getAdminLocale(): Promise<AdminLocale> {
  const v = (await cookies()).get(ADMIN_LANG_COOKIE)?.value as AdminLocale | undefined;
  return v && adminLocales.includes(v) ? v : "uz";
}

export async function getAdminDict() {
  const locale = await getAdminLocale();
  return { locale, t: adminDicts[locale] };
}
