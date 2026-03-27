import type { Option, SubtitleMode } from "@/types";

/**
 * Enforced upload ceiling for predictable browser memory usage.
 */
export const MAX_VIDEO_BYTES = 200 * 1024 * 1024;

/**
 * Deepgram configuration is centralized so provider implementations stay clean.
 */
export const DEEPGRAM_CONFIG = {
  language: "zh-HK",
  model: "nova-3",
  smartFormat: true,
  punctuate: true,
} as const;

/**
 * API key onboarding links shown in the setup card.
 */
export const PROVIDER_LINKS = {
  deepgram: "https://console.deepgram.com/signup",
  googleTranslate:
    "https://console.cloud.google.com/apis/library/translate.googleapis.com",
} as const;

/**
 * Storage keys are versioned to make future migrations safe.
 */
export const STORAGE_KEYS = {
  deepgram: "yuesub.session.deepgramKey.v1",
  google: "yuesub.session.googleKey.v1",
} as const;

/**
 * User-facing subtitle mode options.
 */
export const SUBTITLE_MODE_OPTIONS: Array<Option & { value: SubtitleMode }> = [
  { label: "Traditional Chinese", value: "zh" },
  { label: "Chinese + Jyutping", value: "zh-jyutping" },
  { label: "Chinese + Jyutping + English", value: "triple" },
];

/**
 * Available playback speed presets exposed by the player toolbar.
 */
export const PLAYBACK_SPEEDS = [0.75, 1, 1.25, 1.5, 2] as const;
