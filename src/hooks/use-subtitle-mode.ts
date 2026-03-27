"use client";

import { useState } from "react";
import type { SubtitleMode } from "@/types";

/**
 * Holds the active subtitle mode selected by the user.
 */
export function useSubtitleMode(defaultMode: SubtitleMode = "triple") {
  const [mode, setMode] = useState<SubtitleMode>(defaultMode);

  return {
    mode,
    setMode,
  };
}
