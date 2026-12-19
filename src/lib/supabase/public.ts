import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "./env";

/**
 * Cookie-less client for public pages. It always acts as an anonymous
 * visitor, so RLS limits it to published content, and because it does not
 * read cookies the pages that use it can be statically cached (ISR).
 */
export function publicClient() {
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
