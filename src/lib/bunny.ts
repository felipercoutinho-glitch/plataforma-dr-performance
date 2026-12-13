import "server-only";
import { createHash } from "node:crypto";

/** Monta o endereço do player do Bunny Stream; assina o link quando a chave de token existe. */
export function bunnyEmbedUrl(videoId: string, startSeconds = 0): string | null {
  const libraryId = process.env.NEXT_PUBLIC_BUNNY_LIBRARY_ID;
  if (!libraryId) return null;
  const url = new URL(`https://iframe.mediadelivery.net/embed/${libraryId}/${videoId}`);
  url.searchParams.set("autoplay", "false");
  url.searchParams.set("preload", "true");
  url.searchParams.set("responsive", "true");
  if (startSeconds > 10) url.searchParams.set("t", String(startSeconds)); // continua de onde parou

  const key = process.env.BUNNY_TOKEN_KEY;
  if (key) {
    const expires = Math.floor(Date.now() / 1000) + 6 * 60 * 60; // link vale 6 horas
    const token = createHash("sha256").update(key + videoId + expires).digest("hex");
    url.searchParams.set("token", token);
    url.searchParams.set("expires", String(expires));
  }
  return url.toString();
}
