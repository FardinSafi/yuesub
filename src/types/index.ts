/**
 * Supported subtitle rendering modes used by the player and VTT formatter.
 */
export type SubtitleMode = "zh" | "zh-jyutping" | "triple";

/**
 * Canonical subtitle segment shape produced by the server pipeline.
 * Times are in seconds to align with WebVTT and Plyr expectations.
 */
export interface SubtitleSegment {
  start: number;
  end: number;
  zh: string;
  jyutping: string;
  en?: string;
}

/**
 * Progress event contract streamed from the API route.
 */
export interface PipelineProgressEvent {
  requestId: string;
  step:
    | "validating"
    | "transcribing"
    | "converting_jyutping"
    | "translating"
    | "building_vtt"
    | "complete"
    | "warning"
    | "error";
  progress: number;
  message: string;
  warning?: string;
  errorCode?: string;
}

/**
 * Final payload emitted when subtitle generation is complete.
 */
export interface SubtitleGenerationResult {
  requestId: string;
  generatedAt: string;
  segments: SubtitleSegment[];
  webvtt: string;
}

/**
 * Generic select option used by reusable UI controls.
 */
export interface Option {
  label: string;
  value: string;
}
