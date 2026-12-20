import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

const MB = 1024 * 1024;

// Supabase Free plan: 1 GB file storage, 500 MB database. After upgrading
// the plan, set STORAGE_LIMIT_MB / DATABASE_LIMIT_MB (server environment
// variables) so the meter shows the new limits; no code change needed.
const limit = (v: string | undefined, fallback: number) => (Number(v) > 0 ? Number(v) : fallback) * MB;
export const STORAGE_LIMIT = limit(process.env.STORAGE_LIMIT_MB, 1024);
export const DATABASE_LIMIT = limit(process.env.DATABASE_LIMIT_MB, 500);

export type Usage = { bytes: number; files: number; dbBytes: number; storageLimit: number; dbLimit: number; percent: number };

/** Storage and database usage (admins only; null if it cannot be read). */
export async function getUsage(sb: SupabaseClient): Promise<Usage | null> {
  const { data, error } = await sb.rpc("media_usage").maybeSingle<{ bytes: number; files: number; db_bytes: number }>();
  if (error || !data) {
    if (error) console.error("[media_usage]", error.message);
    return null;
  }
  const bytes = Number(data.bytes);
  const dbBytes = Number(data.db_bytes);
  return {
    bytes,
    files: Number(data.files),
    dbBytes,
    storageLimit: STORAGE_LIMIT,
    dbLimit: DATABASE_LIMIT,
    // The fuller of the two decides how worried the owner should be.
    percent: Math.round(Math.max(bytes / STORAGE_LIMIT, dbBytes / DATABASE_LIMIT) * 100),
  };
}
