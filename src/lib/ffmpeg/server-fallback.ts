import ffmpeg from "fluent-ffmpeg";

/**
 * This module exists intentionally as a documented fallback entry point.
 * YueSub relies on browser-side FFmpeg WASM for normal operation, but this
 * export makes it straightforward to plug in a server fallback later.
 */
export function getServerFfmpegFallback() {
  return ffmpeg;
}
