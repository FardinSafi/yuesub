import { AppError, ErrorCodes } from "@/utils/errors";
import type {
  GoogleTranslationConfig,
  TranslationProvider,
} from "@/lib/providers/translation/types";

interface GoogleTranslationResponse {
  data?: {
    translations?: Array<{
      translatedText: string;
    }>;
  };
  error?: {
    message: string;
  };
}

/**
 * Google Cloud Translation provider implementation.
 */
export class GoogleTranslationProvider implements TranslationProvider {
  constructor(private readonly config: GoogleTranslationConfig) {}

  async translateBatch(
    texts: string[],
    source: string,
    target: string,
  ): Promise<string[]> {
    if (!texts.length) {
      return [];
    }

    const url = new URL("https://translation.googleapis.com/language/translate/v2");
    url.searchParams.set("key", this.config.apiKey);

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        q: texts,
        source,
        target,
        format: "text",
      }),
    });

    if (response.status === 401 || response.status === 403) {
      throw new AppError(
        ErrorCodes.INVALID_GOOGLE_KEY,
        "Google Cloud Translation rejected the provided API key.",
      );
    }

    if (!response.ok) {
      throw new AppError(
        ErrorCodes.PIPELINE_FAILED,
        `Google translation failed with status ${response.status}.`,
      );
    }

    const data = (await response.json()) as GoogleTranslationResponse;
    if (data.error) {
      throw new AppError(
        ErrorCodes.PIPELINE_FAILED,
        `Google translation error: ${data.error.message}`,
      );
    }

    const translated = data.data?.translations?.map((entry) => entry.translatedText);
    if (!translated || translated.length !== texts.length) {
      throw new AppError(
        ErrorCodes.PIPELINE_FAILED,
        "Google translation returned an unexpected response payload.",
      );
    }

    return translated;
  }
}
