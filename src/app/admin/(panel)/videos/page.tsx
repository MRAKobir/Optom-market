import { VideoManager } from "@/components/admin/VideoManager";
import { requireAdmin } from "@/lib/admin/auth";
import type { Video } from "@/lib/types";

export default async function AdminVideos() {
  const { sb } = await requireAdmin();
  const [{ data, error }, { data: linked }] = await Promise.all([
    sb.from("videos").select("*").order("sort_order").order("created_at"),
    sb.from("products").select("video_id").not("video_id", "is", null).limit(10000),
  ]);
  if (error) throw new Error(error.message);
  const counts: Record<string, number> = {};
  for (const p of linked ?? []) if (p.video_id) counts[p.video_id] = (counts[p.video_id] ?? 0) + 1;
  return <VideoManager videos={(data ?? []) as Video[]} linked={counts} />;
}
