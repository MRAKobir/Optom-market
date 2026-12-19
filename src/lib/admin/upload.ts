"use client";

import { IMAGE_TYPES, MAX_IMAGE_INPUT_BYTES, MAX_VIDEO_BYTES, VIDEO_TYPES } from "../media";
import { browserClient } from "../supabase/browser";
import { MEDIA_BUCKET, SUPABASE_URL } from "../supabase/env";

export class UploadError extends Error {
  constructor(public code: "fileType" | "fileSize" | "decode" | "upload" | "storage" | "unauthorized") {
    super(code);
  }
}

export type ProcessedImage = { full: Blob; thumb: Blob; width: number; height: number; preview: string };

export function checkImage(file: File) {
  if (!(IMAGE_TYPES as readonly string[]).includes(file.type)) throw new UploadError("fileType");
  if (file.size > MAX_IMAGE_INPUT_BYTES) throw new UploadError("fileSize");
}

export function checkVideo(file: File) {
  if (!(VIDEO_TYPES as readonly string[]).includes(file.type)) throw new UploadError("fileType");
  if (file.size > MAX_VIDEO_BYTES) throw new UploadError("fileSize");
}

/** Scales to fit inside max×max keeping the aspect ratio (never upscales). */
function fit(w: number, h: number, max: number) {
  const s = Math.min(1, max / Math.max(w, h));
  return { w: Math.max(1, Math.round(w * s)), h: Math.max(1, Math.round(h * s)) };
}

async function encode(bitmap: ImageBitmap, max: number, quality: number, keepAlpha: boolean): Promise<Blob> {
  const { w, h } = fit(bitmap.width, bitmap.height, max);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new UploadError("decode");
  if (!keepAlpha) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
  }
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, w, h);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", quality));
  // Very old browsers cannot encode WebP and silently return PNG; still fine.
  if (!blob) throw new UploadError("decode");
  return blob;
}

/**
 * Optimises a photo in the browser before upload: corrects EXIF rotation,
 * resizes (full ≤ 2000 px, thumbnail ≤ 640 px on the long side) and encodes
 * WebP. 300 photos therefore cost tens of MB of storage, not gigabytes,
 * and visitors download small files.
 */
export async function processImage(file: File, opts: { max?: number; thumb?: number; keepAlpha?: boolean } = {}): Promise<ProcessedImage> {
  checkImage(file);
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new UploadError("decode");
  }
  try {
    const keepAlpha = opts.keepAlpha ?? file.type === "image/png";
    const full = await encode(bitmap, opts.max ?? 2000, 0.86, keepAlpha);
    const thumb = await encode(bitmap, opts.thumb ?? 640, 0.8, keepAlpha);
    const { w, h } = fit(bitmap.width, bitmap.height, opts.max ?? 2000);
    return { full, thumb, width: w, height: h, preview: URL.createObjectURL(thumb) };
  } finally {
    bitmap.close();
  }
}

export function newKey() {
  return crypto.randomUUID();
}

/**
 * Uploads straight from the browser to Supabase Storage with the admin's own
 * session token (Storage policies verify the admin). XHR is used because it
 * reports upload progress; fetch does not.
 */
export async function uploadFile(path: string, body: Blob, contentType: string, onProgress?: (fraction: number) => void) {
  const { data } = await browserClient().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new UploadError("unauthorized");
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${SUPABASE_URL}/storage/v1/object/${MEDIA_BUCKET}/${path}`);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("apikey", key);
    xhr.setRequestHeader("Content-Type", contentType);
    xhr.setRequestHeader("Cache-Control", "max-age=31536000");
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total);
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve();
      reject(new UploadError(xhr.status === 401 || xhr.status === 403 ? "storage" : xhr.status === 413 ? "fileSize" : "upload"));
    };
    xhr.onerror = () => reject(new UploadError("upload"));
    xhr.send(body);
  });
  onProgress?.(1);
}

/** Uploads an already processed photo as full + thumbnail under `${folder}/`. */
export async function uploadProcessed(folder: string, img: ProcessedImage, onProgress?: (f: number) => void) {
  const key = newKey();
  const path = `${folder}/${key}.webp`;
  const thumb_path = `${folder}/${key}-thumb.webp`;
  const total = img.full.size + img.thumb.size;
  await uploadFile(thumb_path, img.thumb, "image/webp", (f) => onProgress?.((f * img.thumb.size) / total));
  await uploadFile(path, img.full, "image/webp", (f) => onProgress?.((img.thumb.size + f * img.full.size) / total));
  return { path, thumb_path, width: img.width, height: img.height };
}

/** Single image without a separate thumbnail (logo, hero, category, poster, promotion). */
export async function uploadSingleImage(folder: string, file: File, onProgress?: (f: number) => void, max = 2000) {
  const img = await processImage(file, { max, thumb: 16 });
  URL.revokeObjectURL(img.preview);
  const path = `${folder}/${newKey()}.webp`;
  await uploadFile(path, img.full, "image/webp", onProgress);
  return { path, width: img.width, height: img.height };
}

export async function uploadVideo(file: File, onProgress?: (f: number) => void) {
  checkVideo(file);
  const ext = file.type === "video/webm" ? "webm" : "mp4";
  const path = `videos/${newKey()}.${ext}`;
  await uploadFile(path, file, file.type, onProgress);
  return { path, mime_type: file.type, size_bytes: file.size };
}
