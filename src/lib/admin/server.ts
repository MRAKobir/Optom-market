import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { MEDIA_BUCKET } from "../supabase/env";
import { getAdmin } from "./auth";
import type { ErrorCode } from "./i18n";

export type Fail = { ok: false; error: ErrorCode | "unknown" };
export type Ok<T = object> = { ok: true } & T;
export type Result<T = object> = Ok<T> | Fail;

export class ActionError extends Error {
  constructor(public code: ErrorCode | "unknown") {
    super(code);
  }
}

/** Runs a mutation as the verified administrator and maps failures to codes. */
export async function asAdmin<T extends object>(fn: (sb: SupabaseClient) => Promise<T>): Promise<Result<T>> {
  try {
    const admin = await getAdmin();
    if (!admin) return { ok: false, error: "unauthorized" };
    const value = await fn(admin.sb);
    // Every page shares the root layout, so this refreshes the whole public site.
    revalidatePath("/", "layout");
    return { ok: true, ...value };
  } catch (e) {
    if (e instanceof ActionError) return { ok: false, error: e.code };
    console.error("[admin action]", e);
    return { ok: false, error: "unknown" };
  }
}

/** Throws a mapped ActionError for a Supabase/Postgres error. */
export function check(error: { code?: string; message: string } | null) {
  if (!error) return;
  if (error.code === "23505") throw new ActionError("slugTaken");
  if (error.code === "23514" && /subcategor/.test(error.message)) throw new ActionError("parent");
  if (error.code === "23503") throw new ActionError("inUse");
  if (error.code === "23514" || error.code === "22P02" || error.code === "22007") throw new ActionError("invalid");
  if (error.code === "42501") throw new ActionError("unauthorized");
  if (error.code === "PGRST116") throw new ActionError("notFound");
  throw new Error(error.message);
}

/** Returns the row of a `.single()` query, or throws a mapped error. */
export function one<T>(res: { data: T; error: { code?: string; message: string } | null }): NonNullable<T> {
  check(res.error);
  if (res.data == null) throw new ActionError("notFound");
  return res.data;
}

// ───────── input sanitising ─────────

const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** Trimmed plain text with control characters removed and a hard length cap. */
export function text(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  return v.replace(CONTROL, "").replace(/\r\n/g, "\n").trim().slice(0, max);
}

export function bool(v: unknown): boolean {
  return v === true || v === "true" || v === "on";
}

export function uuid(v: unknown): string {
  if (typeof v !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)) {
    throw new ActionError("invalid");
  }
  return v;
}

export function optionalUuid(v: unknown): string | null {
  return v == null || v === "" ? null : uuid(v);
}

/** "12 500", "12500,5" → 12500.5; empty → null. */
export function price(v: unknown): number | null {
  if (v == null || v === "") return null;
  const n = Number(String(v).replace(/[\s\u00a0]/g, "").replace(",", "."));
  if (!Number.isFinite(n) || n < 0 || n >= 1e12) throw new ActionError("price");
  return Math.round(n * 100) / 100;
}

export function isoDate(v: unknown): string | null {
  if (v == null || v === "") return null;
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) throw new ActionError("invalid");
  return v;
}

// ───────── storage ─────────

/** Deletes files from the media bucket; failures are logged, not fatal,
 *  because the database row is the source of truth for what is shown. */
export async function removeFiles(sb: SupabaseClient, paths: (string | null | undefined)[]) {
  const list = [...new Set(paths.filter((p): p is string => !!p))];
  if (!list.length) return;
  const { error } = await sb.storage.from(MEDIA_BUCKET).remove(list);
  if (error) console.error("[storage remove]", error.message, list);
}

/** Files still referenced by the gallery or settings must not be deleted
 *  when another record stops using them (e.g. hero image picked from gallery). */
export async function unreferenced(sb: SupabaseClient, paths: (string | null | undefined)[]) {
  const list = paths.filter((p): p is string => !!p);
  if (!list.length) return [];
  const [{ data: g }, { data: s }] = await Promise.all([
    sb.from("gallery_photos").select("path,thumb_path").or(`path.in.(${list.map(q).join(",")}),thumb_path.in.(${list.map(q).join(",")})`),
    sb.from("website_settings").select("logo_path,hero_image_path,market1_image_path,market2_image_path").eq("id", 1).maybeSingle(),
  ]);
  const used = new Set<string>();
  g?.forEach((r) => (used.add(r.path), used.add(r.thumb_path)));
  if (s?.logo_path) used.add(s.logo_path);
  if (s?.hero_image_path) used.add(s.hero_image_path);
  if (s?.market1_image_path) used.add(s.market1_image_path);
  if (s?.market2_image_path) used.add(s.market2_image_path);
  return list.filter((p) => !used.has(p));
}

const q = (s: string) => `"${s.replace(/"/g, "")}"`;

/** Rewrites sort_order 10, 20, 30… in the given id order. */
export async function writeOrder(sb: SupabaseClient, table: string, ids: string[]) {
  const results = await Promise.all(ids.map((id, i) => sb.from(table).update({ sort_order: (i + 1) * 10 }).eq("id", id)));
  results.forEach((r) => check(r.error));
}

/** Moves one row up or down within its table's ordering. */
export async function moveRow(sb: SupabaseClient, table: string, id: string, dir: -1 | 1, scope?: { column: string; value: string | null }) {
  let query = sb.from(table).select("id").order("sort_order").order("created_at");
  if (scope) query = scope.value === null ? query.is(scope.column, null) : query.eq(scope.column, scope.value);
  const { data, error } = await query;
  check(error);
  const ids = (data ?? []).map((r: { id: string }) => r.id);
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i < 0) throw new ActionError("notFound");
  if (j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  await writeOrder(sb, table, ids);
}
