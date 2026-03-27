import type { SubtitleMode, SubtitleSegment } from "@/types";

/**
 * Converts a canonical segment into mode-specific multi-line cue text.
 */
export function formatSubtitleCue(
  segment: SubtitleSegment,
  mode: SubtitleMode,
): string {
  if (mode === "zh") {
    return segment.zh;
  }

  if (mode === "zh-jyutping") {
    return `${segment.zh}\n${segment.jyutping}`;
  }

  return [segment.zh, segment.jyutping, segment.en ?? ""].join("\n").trim();
}
