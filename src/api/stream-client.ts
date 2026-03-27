import type { GenerateSubtitlesStreamMessage } from "@/types/api";

/**
 * Parses text/event-stream chunks from a fetch response body.
 * The route returns SSE-formatted lines over a POST response stream,
 * so this client decoder converts raw chunks into typed messages.
 */
export async function readSseStream(
  stream: ReadableStream<Uint8Array>,
  onMessage: (message: GenerateSubtitlesStreamMessage) => void,
): Promise<void> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) {
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    const chunks = buffer.split("\n\n");
    buffer = chunks.pop() ?? "";

    for (const chunk of chunks) {
      const dataLine = chunk
        .split("\n")
        .find((line) => line.startsWith("data:"));

      if (!dataLine) {
        continue;
      }

      const payload = dataLine.slice(5).trim();
      if (!payload) {
        continue;
      }

      onMessage(JSON.parse(payload) as GenerateSubtitlesStreamMessage);
    }
  }
}
