import { GoogleTranslationProvider } from "@/lib/providers/translation/google";
import { NoopTranslationProvider } from "@/lib/providers/translation/noop";
import type {
  GoogleTranslationConfig,
  TranslationProvider,
} from "@/lib/providers/translation/types";

/**
 * Translation provider factory to support future engines without
 * touching the subtitle orchestration flow.
 */
export function createTranslationProvider(
  config?: GoogleTranslationConfig,
): TranslationProvider {
  if (!config?.apiKey?.trim()) {
    return new NoopTranslationProvider();
  }

  return new GoogleTranslationProvider(config);
}
