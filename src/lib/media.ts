import { MEDIA_BUCKET, SUPABASE_URL } from "./supabase/env";

/** Public URL of a file in the media bucket (or null when there is none). */
export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return `${SUPABASE_URL}/storage/v1/object/public/${MEDIA_BUCKET}/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
export const VIDEO_TYPES = ["video/mp4", "video/webm"] as const;

/** Largest original photo accepted before in-browser optimisation. */
export const MAX_IMAGE_INPUT_BYTES = 30 * 1024 * 1024;
/** Matches the Storage bucket limit (Supabase Free plan maximum per file). */
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

/** Storage paths the app is allowed to register in the database. */
export const SAFE_PATH = /^(products|categories|gallery|videos|posters|promotions|site)\/[a-z0-9-]+(\/[a-z0-9-]+)*\.(webp|jpg|png|avif|mp4|webm)$/;

export function isSafePath(path: unknown, prefix?: string): path is string {
  return typeof path === "string" && SAFE_PATH.test(path) && (!prefix || path.startsWith(prefix));
}
