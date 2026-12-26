import { mediaUrl } from "./media";
import type { Video } from "./types";

/**
 * Films that ship with the website itself (public/film) instead of Storage, so
 * they use none of the shop's storage space. Such a video is an ordinary row
 * in "Videolar" whose link points at /film/<name>.mp4; the owner can hide or
 * replace it there like any other video.
 */
type Film = { ratio: number; seconds: number; chapters: { slug: string; at: number }[] };

const FILMS: Record<string, Film> = {
  "shop-tour-1": {
    ratio: 9 / 16,
    seconds: 36,
    chapters: ["womens", "mens", "bathroom", "cleaning", "household", "kitchen", "technical", "kids", "other"].map((slug, i) => ({
      slug,
      at: 4.8 + i * 2.4,
    })),
  },
};
/** Every chapter lasts this long. */
export const CHAPTER_SECONDS = 2.4;

export function videoFiles(video: Video) {
  const name = !video.video_path && video.external_url?.match(/\/film\/([a-z0-9-]+)\.mp4$/)?.[1];
  const film = name ? FILMS[name] : undefined;
  if (name && film) {
    return { src: `/film/${name}.mp4`, poster: mediaUrl(video.poster_path) ?? `/film/${name}.jpg`, loop: `/film/${name}-loop.mp4`, film };
  }
  return { src: video.external_url ?? mediaUrl(video.video_path), poster: mediaUrl(video.poster_path), loop: null, film: null };
}
