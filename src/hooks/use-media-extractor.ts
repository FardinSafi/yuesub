"use client";

import { useMemo, useState } from "react";
import { BrowserAudioExtractor } from "@/lib/ffmpeg/extractor";

/**
 * Encapsulates FFmpeg extraction lifecycle and progress state.
 */
export function useMediaExtractor() {
  const extractor = useMemo(() => new BrowserAudioExtractor(), []);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractProgress, setExtractProgress] = useState(0);

  const extractAudio = async (file: File): Promise<Blob> => {
    setIsExtracting(true);
    setExtractProgress(0);

    try {
      return await extractor.extractMp3(file, setExtractProgress);
    } finally {
      setIsExtracting(false);
    }
  };

  return {
    isExtracting,
    extractProgress,
    extractAudio,
  };
}
