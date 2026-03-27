import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { runSubtitlePipeline } from "@/services/subtitle-pipeline";
import { AppError, ErrorCodes } from "@/utils/errors";
import type { GenerateSubtitlesStreamMessage } from "@/types/api";

/**
 * Sends one SSE-formatted event frame to the client stream.
 */
function enqueueEvent(
  controller: ReadableStreamDefaultController<Uint8Array>,
  event: GenerateSubtitlesStreamMessage,
): void {
  const encoder = new TextEncoder();
  controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
}

/**
 * Single heavy processing endpoint for subtitle generation.
 * The endpoint accepts multipart form data and streams progress updates
 * as SSE-formatted chunks over the same POST response.
 */
export async function POST(request: Request): Promise<Response> {
  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Request body could not be parsed as form data." },
      { status: 400 },
    );
  }

  const deepgramApiKey = String(formData.get("deepgramApiKey") ?? "").trim();
  const googleApiKey = String(formData.get("googleApiKey") ?? "").trim();
  const audioFile = formData.get("audio") as File | null;

  if (!deepgramApiKey) {
    return NextResponse.json(
      { error: "Deepgram API key is required." },
      { status: 400 },
    );
  }

  if (!audioFile) {
    return NextResponse.json(
      { error: "Audio payload is missing from request." },
      { status: 400 },
    );
  }

  const requestId = randomUUID();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        enqueueEvent(controller, {
          type: "progress",
          payload: {
            requestId,
            step: "validating",
            progress: 10,
            message: "Validating request and preparing pipeline...",
          },
        });

        const audioBytes = await audioFile.arrayBuffer();

        const result = await runSubtitlePipeline({
          requestId,
          audioBytes,
          mimeType: audioFile.type || "audio/mpeg",
          deepgramApiKey,
          googleApiKey,
          onProgress: (event) => {
            const messageType = event.step === "warning" ? "warning" : "progress";
            enqueueEvent(controller, {
              type: messageType,
              payload: event,
            });
          },
        });

        enqueueEvent(controller, {
          type: "complete",
          payload: result,
        });
      } catch (error) {
        const fallback = {
          requestId,
          step: "error" as const,
          progress: 100,
          message: "Subtitle generation failed unexpectedly.",
          errorCode: ErrorCodes.PIPELINE_FAILED,
        };

        if (error instanceof AppError) {
          enqueueEvent(controller, {
            type: "error",
            payload: {
              ...fallback,
              message: error.message,
              errorCode: error.code,
            },
          });
        } else {
          enqueueEvent(controller, {
            type: "error",
            payload: fallback,
          });
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
