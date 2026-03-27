"use client";

import { useEffect, useState } from "react";
import {
  attachSessionUnloadCleanup,
  getStoredKeys,
  storeKeys,
} from "@/lib/storage/key-manager";

/**
 * Manages API keys in browser storage with session-only semantics.
 */
export function useSessionKeys() {
  const [deepgramKey, setDeepgramKey] = useState("");
  const [googleKey, setGoogleKey] = useState("");

  useEffect(() => {
    const stored = getStoredKeys();
    setDeepgramKey(stored.deepgramKey);
    setGoogleKey(stored.googleKey);

    return attachSessionUnloadCleanup();
  }, []);

  const saveKeys = (nextDeepgramKey: string, nextGoogleKey: string) => {
    setDeepgramKey(nextDeepgramKey);
    setGoogleKey(nextGoogleKey);
    storeKeys(nextDeepgramKey, nextGoogleKey);
  };

  return {
    deepgramKey,
    googleKey,
    saveKeys,
  };
}
