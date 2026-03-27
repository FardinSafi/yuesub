"use client";

import { useEffect, useRef } from "react";

interface PlyrInstance {
  destroy: () => void;
  speed: number;
}

type PlyrConstructor = new (
  target: HTMLElement,
  options?: Record<string, unknown>,
) => PlyrInstance;

/**
 * Encapsulates Plyr lifecycle so the player can be reused safely
 * across React rerenders.
 */
export function usePlyrPlayer() {
  const videoElementRef = useRef<HTMLVideoElement | null>(null);
  const playerRef = useRef<PlyrInstance | null>(null);

  useEffect(() => {
    let cancelled = false;

    const bootPlayer = async () => {
      if (!videoElementRef.current || playerRef.current) {
        return;
      }

      const plyrModule = (await import("plyr")) as unknown as {
        default: PlyrConstructor;
      };
      const Player = plyrModule.default;

      if (cancelled || !videoElementRef.current) {
        return;
      }

      playerRef.current = new Player(videoElementRef.current, {
        controls: [
          "play-large",
          "play",
          "progress",
          "current-time",
          "duration",
          "mute",
          "volume",
          "captions",
          "settings",
          "pip",
          "fullscreen",
        ],
        captions: {
          active: true,
          update: true,
        },
        settings: ["captions", "speed"],
        speed: {
          selected: 1,
          options: [0.75, 1, 1.25, 1.5, 2],
        },
      });
    };

    void bootPlayer();

    return () => {
      cancelled = true;
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, []);

  return {
    videoElementRef,
    playerRef,
  };
}
