import type { SubtitleMode, SubtitleSegment } from "@/types";
import { formatSubtitleCue } from "@/lib/webvtt/formatter";
import { toVttTimestamp } from "@/utils/time";

/**
 * Builds a standards-compliant WebVTT file from canonical subtitle segments.
 */
export function buildWebVtt(
  segments: SubtitleSegment[],
  mode: SubtitleMode = "triple",
): string {
  const lines: string[] = ["WEBVTT", ""];

  segments.forEach((segment, index) => {
    lines.push(String(index + 1));
    lines.push(
      `${toVttTimestamp(segment.start)} --> ${toVttTimestamp(segment.end)}`,
    );
    lines.push(formatSubtitleCue(segment, mode));
    lines.push("");
  });

  return lines.join("\n");
}
