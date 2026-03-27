/**
 * Application-level error code map used for user-friendly messaging.
 */
export const ErrorCodes = {
  INVALID_FILE_TYPE: "INVALID_FILE_TYPE",
  FILE_TOO_LARGE: "FILE_TOO_LARGE",
  MISSING_DEEPGRAM_KEY: "MISSING_DEEPGRAM_KEY",
  INVALID_DEEPGRAM_KEY: "INVALID_DEEPGRAM_KEY",
  INVALID_GOOGLE_KEY: "INVALID_GOOGLE_KEY",
  FFMPEG_LOAD_FAILED: "FFMPEG_LOAD_FAILED",
  PIPELINE_FAILED: "PIPELINE_FAILED",
  NETWORK_FAILED: "NETWORK_FAILED",
} as const;

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];

/**
 * Typed error object to preserve machine-readable code while carrying
 * user-facing message text.
 */
export class AppError extends Error {
  public readonly code: ErrorCode;

  constructor(code: ErrorCode, message: string) {
    super(message);
    this.code = code;
    this.name = "AppError";
  }
}
