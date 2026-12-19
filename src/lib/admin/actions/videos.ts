"use server";

import { isSafePath } from "@/lib/media";
import { ActionError, asAdmin, bool, check, moveRow, removeFiles, text, uuid } from "../server";

export type VideoInput = {
  title_uz: string;
  title_ru: string;
  description_uz: string;
  description_ru: string;
  video_path: string | null;
  mime_type: string | null;
  size_bytes: number | null;
  external_url: string;
  poster_path: string | null;
  is_published: boolean;
};

const MIME = ["video/mp4", "video/webm"];

export async function saveVideo(id: string | null, input: VideoInput) {
  return asAdmin(async (sb) => {
    const external = text(input.external_url, 500);
    const row = {
      title_uz: text(input.title_uz, 200),
      title_ru: text(input.title_ru, 200),
      description_uz: text(input.description_uz, 2000),
      description_ru: text(input.description_ru, 2000),
      video_path: input.video_path || null,
      mime_type: input.video_path ? input.mime_type : null,
      size_bytes: input.video_path && input.size_bytes ? Math.round(Number(input.size_bytes)) : null,
      external_url: external || null,
      poster_path: input.poster_path || null,
      is_published: bool(input.is_published),
    };
    if (!row.title_uz && !row.title_ru) throw new ActionError("name");
    if (row.video_path && (!isSafePath(row.video_path, "videos/") || !MIME.includes(row.mime_type ?? ""))) throw new ActionError("invalid");
    if (row.poster_path && !isSafePath(row.poster_path, "posters/")) throw new ActionError("invalid");
    if (row.external_url && !/^https:\/\/[^\s]+$/.test(row.external_url)) throw new ActionError("url");
    if (!row.video_path && !row.external_url) throw new ActionError("invalid");
    // An uploaded file wins over a link; keep only one source.
    if (row.video_path) row.external_url = null;
    if (row.external_url && !row.video_path) row.mime_type = /\.webm(\?|$)/i.test(row.external_url) ? "video/webm" : "video/mp4";

    if (id) {
      const { data: old, error: e0 } = await sb.from("videos").select("video_path,poster_path").eq("id", uuid(id)).single();
      check(e0);
      check((await sb.from("videos").update(row).eq("id", id)).error);
      await removeFiles(sb, [
        old.video_path !== row.video_path ? old.video_path : null,
        old.poster_path !== row.poster_path ? old.poster_path : null,
      ]);
      return { id };
    }
    const { data: last } = await sb.from("videos").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
    const { data, error } = await sb.from("videos").insert({ ...row, sort_order: (last?.sort_order ?? 0) + 10 }).select("id").single();
    check(error);
    return { id: data.id as string };
  });
}

export async function setVideoPublished(id: string, published: boolean) {
  return asAdmin(async (sb) => {
    check((await sb.from("videos").update({ is_published: bool(published) }).eq("id", uuid(id))).error);
    return {};
  });
}

export async function moveVideo(id: string, dir: -1 | 1) {
  return asAdmin(async (sb) => {
    await moveRow(sb, "videos", uuid(id), dir === -1 ? -1 : 1);
    return {};
  });
}

export async function deleteVideo(id: string) {
  return asAdmin(async (sb) => {
    const { data, error } = await sb.from("videos").delete().eq("id", uuid(id)).select("video_path,poster_path").single();
    check(error);
    await removeFiles(sb, [data.video_path, data.poster_path]);
    return {};
  });
}
