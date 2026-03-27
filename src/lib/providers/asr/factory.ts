import { DeepgramAsrProvider } from "@/lib/providers/asr/deepgram";
import type {
  AsrProvider,
  DeepgramProviderConfig,
} from "@/lib/providers/asr/types";

/**
 * Factory used to keep orchestration logic provider-agnostic.
 */
export function createAsrProvider(config: DeepgramProviderConfig): AsrProvider {
  return new DeepgramAsrProvider(config);
}
