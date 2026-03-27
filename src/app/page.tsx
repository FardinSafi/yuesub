"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { KeySetup } from "@/components/key-setup";
import { ProcessingStatus } from "@/components/processing-status";
import { SubtitleModeToggle } from "@/components/subtitle-mode-toggle";
import { VideoPlayer } from "@/components/video-player";
import { VideoUploader } from "@/components/video-uploader";
import { useMediaExtractor } from "@/hooks/use-media-extractor";
import { useSessionKeys } from "@/hooks/use-session-keys";
import { useSubtitleGeneration } from "@/hooks/use-subtitle-generation";
import { useSubtitleMode } from "@/hooks/use-subtitle-mode";
import type { SubtitleGenerationResult } from "@/types";
import { validateDeepgramKey, validateVideoFile } from "@/utils/validators";

/**
 * Main application page implementing the full batch subtitle workflow.
 */
export default function Home() {
  const { deepgramKey, googleKey, saveKeys } = useSessionKeys();
  const [deepgramInput, setDeepgramInput] = useState("");
  const [googleInput, setGoogleInput] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [result, setResult] = useState<SubtitleGenerationResult | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const { mode, setMode } = useSubtitleMode("triple");

  const { isExtracting, extractProgress, extractAudio } = useMediaExtractor();
  const {
    isGenerating,
    progress,
    errorMessage,
    warningMessage,
    generate,
    reset,
  } = useSubtitleGeneration();

  useEffect(() => {
    setDeepgramInput(deepgramKey);
    setGoogleInput(googleKey);
  }, [deepgramKey, googleKey]);

  const isBusy = isExtracting || isGenerating;

  const canGenerate = useMemo(
    () => Boolean(videoFile && deepgramInput.trim()) && !isBusy,
    [videoFile, deepgramInput, isBusy],
  );

  const handleGenerate = async () => {
    setLocalError(null);
    reset();
    setResult(null);

    if (!videoFile) {
      setLocalError("Please upload a video first.");
      return;
    }

    try {
      validateVideoFile(videoFile);
      validateDeepgramKey(deepgramInput);
      saveKeys(deepgramInput, googleInput);

      const audioBlob = await extractAudio(videoFile);
      const generated = await generate({
        audioBlob,
        deepgramApiKey: deepgramInput,
        googleApiKey: googleInput,
      });

      setResult(generated);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while generating subtitles.";
      setLocalError(message);
    }
  };

  const downloadVtt = () => {
    if (!result) {
      return;
    }

    const blob = new Blob([result.webvtt], { type: "text/vtt" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "yuesub-subtitles.vtt";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.15),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(14,116,144,0.25),transparent_50%)]" />

      <main className="relative mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 md:px-8">
        <header className="space-y-2">
          <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">YueSub</p>
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Cantonese Subtitle Generator
          </h1>
          <p className="max-w-3xl text-sm text-slate-300 md:text-base">
            Upload a video, provide your Deepgram key, and generate synchronized Cantonese subtitles with Jyutping and optional English translation.
          </p>
        </header>

        <section className="grid gap-6 lg:grid-cols-2">
          <VideoUploader file={videoFile} onFileChange={setVideoFile} />
          <KeySetup
            deepgramKey={deepgramInput}
            googleKey={googleInput}
            onDeepgramKeyChange={setDeepgramInput}
            onGoogleKeyChange={setGoogleInput}
          />
        </section>

        <ProcessingStatus
          extractionProgress={extractProgress}
          isExtracting={isExtracting}
          progressEvent={progress}
          warningMessage={warningMessage}
          errorMessage={errorMessage ?? localError}
        />

        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" size="lg" onClick={handleGenerate} disabled={!canGenerate}>
            <Sparkles className="mr-2 h-4 w-4" />
            {isBusy ? "Processing..." : "Generate Subtitles"}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={downloadVtt}
            disabled={!result}
          >
            <Download className="mr-2 h-4 w-4" />
            Download VTT
          </Button>
        </div>

        {result && videoFile ? (
          <section className="space-y-4">
            <SubtitleModeToggle mode={mode} onModeChange={setMode} />
            <VideoPlayer videoFile={videoFile} segments={result.segments} mode={mode} />
          </section>
        ) : null}
      </main>
    </div>
  );
}
