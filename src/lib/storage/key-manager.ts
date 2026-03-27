import { STORAGE_KEYS } from "@/constants";

/**
 * Reads API keys from browser storage.
 * Returns empty strings when storage is unavailable (SSR or privacy mode).
 */
export function getStoredKeys(): { deepgramKey: string; googleKey: string } {
  if (typeof window === "undefined") {
    return { deepgramKey: "", googleKey: "" };
  }

  return {
    deepgramKey: window.localStorage.getItem(STORAGE_KEYS.deepgram) ?? "",
    googleKey: window.localStorage.getItem(STORAGE_KEYS.google) ?? "",
  };
}

/**
 * Persists keys in localStorage for the active browser tab session.
 */
export function storeKeys(deepgramKey: string, googleKey: string): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEYS.deepgram, deepgramKey.trim());
  window.localStorage.setItem(STORAGE_KEYS.google, googleKey.trim());
}

/**
 * Deletes any stored API keys immediately.
 */
export function clearStoredKeys(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(STORAGE_KEYS.deepgram);
  window.localStorage.removeItem(STORAGE_KEYS.google);
}

/**
 * Enforces session-only semantics while still using localStorage by
 * clearing keys when the tab is about to unload.
 */
export function attachSessionUnloadCleanup(): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const handleBeforeUnload = () => {
    clearStoredKeys();
  };

  window.addEventListener("beforeunload", handleBeforeUnload);
  return () => window.removeEventListener("beforeunload", handleBeforeUnload);
}
