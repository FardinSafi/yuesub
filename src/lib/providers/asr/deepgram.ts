import { AppError, ErrorCodes } from "@/utils/errors";
import type {
  AsrProvider,
  AsrSegment,
  DeepgramProviderConfig,
} from "@/lib/providers/asr/types";

interface DeepgramResponse {
  results?: {
    channels?: Array<{
      alternatives?: Array<{
        paragraphs?: {
          paragraphs?: Array<{
            start: number;
            end: number;
            sentences?: Array<{
              text: string;
              start: number;
              end: number;
            }>;
          }>;
        };
        words?: Array<{
          punctuated_word?: string;
          start: number;
          end: number;
        }>;
        transcript?: string;
      }>;
    }>;
  };
}

/**
 * Deepgram implementation of the ASR provider contract.
 */
export class DeepgramAsrProvider implements AsrProvider {
  constructor(private readonly config: DeepgramProviderConfig) {}

  async transcribe(audioBytes: ArrayBuffer, mimeType: string): Promise<AsrSegment[]> {
    const url = new URL("https://api.deepgram.com/v1/listen");
    url.searchParams.set("model", "nova-3");
    url.searchParams.set("language", this.config.language);
    url.searchParams.set("smart_format", "true");
    url.searchParams.set("punctuate", "true");
    url.searchParams.set("paragraphs", "true");

    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Token ${this.config.apiKey}`,
        "Content-Type": mimeType || "audio/mpeg",
      },
      body: audioBytes,
    });

    if (response.status === 401 || response.status === 403) {
      throw new AppError(
        ErrorCodes.INVALID_DEEPGRAM_KEY,
        "Deepgram rejected the provided API key.",
      );
    }

    if (!response.ok) {
      throw new AppError(
        ErrorCodes.PIPELINE_FAILED,
        `Deepgram transcription failed with status ${response.status}.`,
      );
    }

    const data = (await response.json()) as DeepgramResponse;
    const firstAlternative =
      data.results?.channels?.[0]?.alternatives?.[0];

    const paragraphSegments =
      firstAlternative?.paragraphs?.paragraphs?.flatMap((paragraph) => {
        if (paragraph.sentences && paragraph.sentences.length > 0) {
          return paragraph.sentences
            .filter((sentence) => sentence.text.trim().length > 0)
            .map((sentence) => ({
              start: sentence.start,
              end: sentence.end,
              text: sentence.text.trim(),
            }));
        }

        return [];
      }) ?? [];

    if (paragraphSegments.length > 0) {
      return paragraphSegments;
    }

    const words = firstAlternative?.words ?? [];
    if (words.length > 0) {
      const mergedText = words
        .map((word) => word.punctuated_word)
        .join(" ")
        .trim();

      return [
        {
          start: words[0]?.start ?? 0,
          end: words[words.length - 1]?.end ?? 0,
          text: mergedText,
        },
      ];
    }

    const transcript = firstAlternative?.transcript?.trim();
    if (transcript) {
      return [{ start: 0, end: 5, text: transcript }];
    }

    return [];
  }
}
