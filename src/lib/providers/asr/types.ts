/**
 * ASR output model normalized for downstream subtitle steps.
 */
export interface AsrSegment {
  start: number;
  end: number;
  text: string;
}

/**
 * ASR provider contract used by the server orchestration layer.
 */
export interface AsrProvider {
  transcribe(audioBytes: ArrayBuffer, mimeType: string): Promise<AsrSegment[]>;
}

/**
 * Provider configuration map for factory construction.
 */
export interface DeepgramProviderConfig {
  apiKey: string;
  language: string;
}
