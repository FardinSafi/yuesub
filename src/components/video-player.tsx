"use client";

import { useEffect, useMemo, useState } from "react";
import type { SubtitleMode, SubtitleSegment } from "@/types";
import { buildWebVtt } from "@/lib/webvtt/builder";
import { usePlyrPlayer } from "@/hooks/use-plyr-player";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlaybackSpeedControl } from "@/components/playback-speed-control";

interface VideoPlayerProps {
  videoFile: File;
  segments: SubtitleSegment[];
  mode: SubtitleMode;
}

/**
 * Plyr-based video playback component with dynamic subtitle track updates.
 */
export function VideoPlayer({ videoFile, segments, mode }: VideoPlayerProps) {
  const { videoElementRef, playerRef } = usePlyrPlayer();
  const [videoUrl, setVideoUrl] = useState("");
  const [subtitleUrl, setSubtitleUrl] = useState("");
  const [playbackRate, setPlaybackRate] = useState(1);

  const vtt = useMemo(() => buildWebVtt(segments, mode), [segments, mode]);

  useEffect(() => {
    const nextVideoUrl = URL.createObjectURL(videoFile);
    setVideoUrl(nextVideoUrl);

    return () => {
      URL.revokeObjectURL(nextVideoUrl);
    };
  }, [videoFile]);

  useEffect(() => {
    const blob = new Blob([vtt], { type: "text/vtt" });
    const nextSubtitleUrl = URL.createObjectURL(blob);
    setSubtitleUrl(nextSubtitleUrl);

    return () => {
      URL.revokeObjectURL(nextSubtitleUrl);
    };
  }, [vtt]);

  useEffect(() => {
    if (videoElementRef.current) {
      videoElementRef.current.playbackRate = playbackRate;
    }

    if (playerRef.current) {
      playerRef.current.speed = playbackRate;
    }
  }, [playbackRate, playerRef, videoElementRef]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>4. Preview with Subtitles</CardTitle>
        <CardDescription>
          Subtitles stay synchronized with your original video and update instantly when mode changes.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <PlaybackSpeedControl value={playbackRate} onChange={setPlaybackRate} />
        <video
          ref={videoElementRef}
          className="w-full rounded-lg"
          playsInline
          controls
          src={videoUrl}
        >
          {subtitleUrl ? (
            <track
              key={subtitleUrl}
              kind="subtitles"
              label="YueSub"
              srcLang="zh-HK"
              src={subtitleUrl}
              default
            />
          ) : null}
        </video>
      </CardContent>
    </Card>
  );
}
