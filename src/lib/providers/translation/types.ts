/**
 * Translation provider contract.
 * Batch translation is used to keep network overhead predictable.
 */
export interface TranslationProvider {
  translateBatch(texts: string[], source: string, target: string): Promise<string[]>;
}

/**
 * Google translation provider config.
 */
export interface GoogleTranslationConfig {
  apiKey: string;
}
