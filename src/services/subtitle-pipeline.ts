import { convertToJyutping } from "@/lib/jyutping/converter";
import { buildWebVtt } from "@/lib/webvtt/builder";
import { createAsrProvider } from "@/lib/providers/asr/factory";
import { createTranslationProvider } from "@/lib/providers/translation/factory";
import type { PipelineProgressEvent, SubtitleGenerationResult, SubtitleSegment } from "@/types";

interface PipelineParams {
  requestId: string;
  audioBytes: ArrayBuffer;
  mimeType: string;
  deepgramApiKey: string;
  googleApiKey?: string;
  onProgress: (event: PipelineProgressEvent) => void;
}

/**
 * Orchestrates the complete subtitle generation flow while remaining
 * provider-agnostic through factory-based dependency injection.
 */
export async function runSubtitlePipeline(
  params: PipelineParams,
): Promise<SubtitleGenerationResult> {
  const asrProvider = createAsrProvider({
    apiKey: params.deepgramApiKey,
    language: "zh-HK",
  });

  const translationProvider = createTranslationProvider(
    params.googleApiKey?.trim() ? { apiKey: params.googleApiKey } : undefined,
  );

  params.onProgress({
    requestId: params.requestId,
    step: "transcribing",
    progress: 25,
    message: "Transcribing Cantonese speech with Deepgram...",
  });

  const asrSegments = await asrProvider.transcribe(params.audioBytes, params.mimeType);

  params.onProgress({
    requestId: params.requestId,
    step: "converting_jyutping",
    progress: 50,
    message: "Converting transcription to Jyutping...",
  });

  const baseSegments: SubtitleSegment[] = asrSegments.map((segment) => ({
    start: segment.start,
    end: segment.end,
    zh: segment.text,
    jyutping: convertToJyutping(segment.text),
    en: "",
  }));

  const hasGoogleKey = Boolean(params.googleApiKey?.trim());
  if (hasGoogleKey) {
    params.onProgress({
      requestId: params.requestId,
      step: "translating",
      progress: 72,
      message: "Translating subtitles into English...",
    });

    const englishLines = await translationProvider.translateBatch(
      baseSegments.map((segment) => segment.zh),
      "zh-TW",
      "en",
    );

    englishLines.forEach((line, index) => {
      baseSegments[index]!.en = line;
    });
  } else {
    params.onProgress({
      requestId: params.requestId,
      step: "warning",
      progress: 72,
      message: "Google API key not provided. English translation was skipped.",
      warning: "English subtitle lines are unavailable in this run.",
    });
  }

  params.onProgress({
    requestId: params.requestId,
    step: "building_vtt",
    progress: 90,
    message: "Building WebVTT subtitle file...",
  });

  const webvtt = buildWebVtt(baseSegments, "triple");

  return {
    requestId: params.requestId,
    generatedAt: new Date().toISOString(),
    segments: baseSegments,
    webvtt,
  };
}
