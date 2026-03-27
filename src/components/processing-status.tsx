"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { PipelineProgressEvent } from "@/types";

interface ProcessingStatusProps {
  extractionProgress: number;
  isExtracting: boolean;
  progressEvent: PipelineProgressEvent | null;
  warningMessage: string | null;
  errorMessage: string | null;
}

/**
 * Consolidated status panel for extraction and server pipeline progress.
 */
export function ProcessingStatus({
  extractionProgress,
  isExtracting,
  progressEvent,
  warningMessage,
  errorMessage,
}: ProcessingStatusProps) {
  const progressValue = isExtracting ? extractionProgress : (progressEvent?.progress ?? 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>3. Processing Status</CardTitle>
        <CardDescription>
          The pipeline runs extraction, transcription, Jyutping conversion, optional translation, and VTT assembly.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Progress value={progressValue} />

        <div className="flex items-center justify-between text-sm text-slate-300">
          <span>
            {isExtracting
              ? "Extracting audio with FFmpeg WASM..."
              : (progressEvent?.message ?? "Waiting to start...")}
          </span>
          <span>{progressValue}%</span>
        </div>

        {warningMessage ? <Badge tone="warning">{warningMessage}</Badge> : null}
        {errorMessage ? <Badge tone="error">{errorMessage}</Badge> : null}
      </CardContent>
    </Card>
  );
}
