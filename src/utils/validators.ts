import { MAX_VIDEO_BYTES } from "@/constants";
import { AppError, ErrorCodes } from "@/utils/errors";
import { bytesToHumanReadable } from "@/utils/time";

/**
 * Ensures a user-selected file is suitable for subtitle generation.
 */
export function validateVideoFile(file: File): void {
  const acceptedMimePrefixes = ["video/mp4", "video/"];
  const isVideo = acceptedMimePrefixes.some((prefix) =>
    file.type.startsWith(prefix),
  );

  if (!isVideo) {
    throw new AppError(
      ErrorCodes.INVALID_FILE_TYPE,
      "Please upload a valid video file. MP4 is strongly recommended.",
    );
  }

  if (file.size > MAX_VIDEO_BYTES) {
    throw new AppError(
      ErrorCodes.FILE_TOO_LARGE,
      `The selected file is ${bytesToHumanReadable(file.size)}. Please keep uploads under 200 MB.`,
    );
  }
}

/**
 * Deepgram key is mandatory for this application.
 */
export function validateDeepgramKey(key: string): void {
  if (!key.trim()) {
    throw new AppError(
      ErrorCodes.MISSING_DEEPGRAM_KEY,
      "Deepgram API key is required to generate subtitles.",
    );
  }
}
