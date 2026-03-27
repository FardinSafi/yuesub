import type { TranslationProvider } from "@/lib/providers/translation/types";

/**
 * No-op translator used when no Google API key is provided.
 */
export class NoopTranslationProvider implements TranslationProvider {
  async translateBatch(texts: string[]): Promise<string[]> {
    return texts.map(() => "");
  }
}
