import type { PipelineProgressEvent, SubtitleGenerationResult } from "@/types";

/**
 * Payload sent by the browser to the processing route.
 * Audio is sent as multipart file data; scalar values are serialized into form fields.
 */
export interface GenerateSubtitlesRequestFields {
  deepgramApiKey: string;
  googleApiKey?: string;
  fileName: string;
  mimeType: string;
}

/**
 * Stream envelope emitted as SSE-formatted JSON messages.
 */
export type GenerateSubtitlesStreamMessage =
  | {
      type: "progress";
      payload: PipelineProgressEvent;
    }
  | {
      type: "warning";
      payload: PipelineProgressEvent;
    }
  | {
      type: "complete";
      payload: SubtitleGenerationResult;
    }
  | {
      type: "error";
      payload: PipelineProgressEvent;
    };
