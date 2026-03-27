"use client";

import { useMemo, useState } from "react";
import { readSseStream } from "@/api/stream-client";
import type { PipelineProgressEvent, SubtitleGenerationResult } from "@/types";

interface GenerateParams {
  audioBlob: Blob;
  deepgramApiKey: string;
  googleApiKey?: string;
}

/**
 * Handles server orchestration requests and consumes stream updates.
 */
export function useSubtitleGeneration() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState<PipelineProgressEvent | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);

  const reset = () => {
    setProgress(null);
    setErrorMessage(null);
    setWarningMessage(null);
  };

  const generate = useMemo(
    () =>
      async (params: GenerateParams): Promise<SubtitleGenerationResult> => {
        setIsGenerating(true);
        setErrorMessage(null);
        setWarningMessage(null);

        const formData = new FormData();
        formData.append(
          "audio",
          new File([params.audioBlob], "extracted-audio.mp3", {
            type: "audio/mpeg",
          }),
        );
        formData.append("deepgramApiKey", params.deepgramApiKey.trim());
        formData.append("googleApiKey", params.googleApiKey?.trim() ?? "");

        const response = await fetch("/api/generate-subtitles", {
          method: "POST",
          body: formData,
        });

        if (!response.ok || !response.body) {
          throw new Error("Pipeline request failed before stream initialization.");
        }

        let finalResult: SubtitleGenerationResult | null = null;

        await readSseStream(response.body, (message) => {
          if (message.type === "progress") {
            setProgress(message.payload);
          }

          if (message.type === "warning") {
            setProgress(message.payload);
            setWarningMessage(message.payload.warning ?? message.payload.message);
          }

          if (message.type === "error") {
            setProgress(message.payload);
            setErrorMessage(message.payload.message);
          }

          if (message.type === "complete") {
            finalResult = message.payload;
            setProgress({
              requestId: message.payload.requestId,
              step: "complete",
              progress: 100,
              message: "Subtitle generation completed.",
            });
          }
        });

        setIsGenerating(false);

        if (!finalResult) {
          throw new Error("Processing ended without a completion event.");
        }

        return finalResult;
      },
    [],
  );

  return {
    isGenerating,
    progress,
    errorMessage,
    warningMessage,
    generate,
    reset,
  };
}
