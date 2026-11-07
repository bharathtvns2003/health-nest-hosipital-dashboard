import { useMemo, useSyncExternalStore } from "react";
import { API_CONFIG, DEV_ACCESS_TOKEN } from "@/config/api";
import type { StoredSession } from "@/utils/session.utils";

const KEY = API_CONFIG.storageKeys.session;

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/**
 * The stored session (facility, staff id), read without touching storage while
 * rendering on the server: null there and on the first client render.
 */
export function useStoredSession(): StoredSession | null {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  return useMemo(() => {
    if (!raw) return null;
    try {
      return JSON.parse(raw) as StoredSession;
    } catch {
      return null;
    }
  }, [raw]);
}

const TOKENS_KEY = API_CONFIG.storageKeys.tokens;

function hasTokensSnapshot(): boolean {
  // A configured dev token counts as signed in (see DEV_ACCESS_TOKEN).
  if (DEV_ACCESS_TOKEN) return true;
  try {
    return window.localStorage.getItem(TOKENS_KEY) !== null;
  } catch {
    return false;
  }
}

/** Whether a signed-in token pair is stored; false on the server and before hydration. */
export function useHasTokens(): boolean {
  return useSyncExternalStore(subscribe, hasTokensSnapshot, () => false);
}
