"use client";

import { AppError, ErrorCodes } from "@/utils/errors";

interface FfmpegProgressEvent {
  progress: number;
}

interface FfmpegInstance {
  load: (config?: Record<string, string>) => Promise<unknown>;
  on: (event: "progress", callback: (event: FfmpegProgressEvent) => void) => void;
  off: (event: "progress", callback: (event: FfmpegProgressEvent) => void) => void;
  writeFile: (path: string, data: Uint8Array) => Promise<unknown>;
  exec: (args: string[]) => Promise<number>;
  readFile: (path: string) => Promise<unknown>;
  deleteFile: (path: string) => Promise<unknown>;
}

/**
 * Progress callback signature consumed by UI hooks.
 */
export type ExtractionProgressHandler = (progress: number) => void;

/**
 * Browser-side FFmpeg wrapper responsible for extracting mono MP3 audio
 * from uploaded videos. This avoids any server-side media dependencies.
 */
export class BrowserAudioExtractor {
  private ffmpeg: FfmpegInstance | null = null;
  private loaded = false;

  private async getFfmpeg(): Promise<FfmpegInstance> {
    if (this.ffmpeg) {
      return this.ffmpeg;
    }

    const ffmpegModule = (await import("@ffmpeg/ffmpeg")) as unknown as {
      FFmpeg: new () => FfmpegInstance;
    };

    this.ffmpeg = new ffmpegModule.FFmpeg();
    return this.ffmpeg;
  }

  async load(): Promise<void> {
    if (this.loaded) {
      return;
    }

    try {
      const ffmpeg = await this.getFfmpeg();
      await ffmpeg.load({
        coreURL: "https://unpkg.com/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.js",
        wasmURL:
          "https://unpkg.com/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.wasm",
      });
      this.loaded = true;
    } catch {
      throw new AppError(
        ErrorCodes.FFMPEG_LOAD_FAILED,
        "Unable to load FFmpeg in this browser. Please refresh and try again.",
      );
    }
  }

  async extractMp3(
    file: File,
    onProgress?: ExtractionProgressHandler,
  ): Promise<Blob> {
    await this.load();
    const ffmpeg = await this.getFfmpeg();

    const progressHandler = ({ progress }: { progress: number }) => {
      onProgress?.(Math.round(progress * 100));
    };

    ffmpeg.on("progress", progressHandler);

    try {
      const inputName = "input-video";
      const outputName = "output-audio.mp3";

      await ffmpeg.writeFile(inputName, new Uint8Array(await file.arrayBuffer()));
      const resultCode = await ffmpeg.exec([
        "-i",
        inputName,
        "-vn",
        "-ac",
        "1",
        "-ar",
        "16000",
        "-b:a",
        "96k",
        outputName,
      ]);

      if (resultCode !== 0) {
        throw new AppError(
          ErrorCodes.PIPELINE_FAILED,
          "Audio extraction failed. Please try a shorter or cleaner video file.",
        );
      }

      const data = await ffmpeg.readFile(outputName);
      if (!(data instanceof Uint8Array)) {
        throw new AppError(
          ErrorCodes.PIPELINE_FAILED,
          "FFmpeg output was not in the expected binary format.",
        );
      }

      const normalizedBytes = new Uint8Array(data.byteLength);
      normalizedBytes.set(data);

      await ffmpeg.deleteFile(inputName);
      await ffmpeg.deleteFile(outputName);

      return new Blob([normalizedBytes.buffer], { type: "audio/mpeg" });
    } finally {
      ffmpeg.off("progress", progressHandler);
    }
  }
}
