import { useEffect, useRef, useState } from "react";
import { elapsedSeconds, todayInIndia } from "@/utils/date.utils";

/** How often useToday re-reads the date, so a page left open overnight rolls over. */
const TODAY_CHECK_MS = 60_000;

/**
 * Seconds since `startedAt`, re-rendering every `intervalMs` until `stoppedAt`
 * is set. The clock is only read in the timer (never while rendering), so the
 * value is 0 until the first tick.
 */
export function useElapsedSeconds(
  startedAt: number | null,
  stoppedAt: number | null,
  intervalMs: number,
): number {
  const [now, setNow] = useState<number | null>(null);
  useInterval(() => setNow(Date.now()), intervalMs, startedAt !== null && stoppedAt === null);

  return elapsedSeconds(startedAt, stoppedAt ?? now ?? startedAt ?? 0);
}

/**
 * True once `active` has stayed true for `afterMs`: for "this is taking a while" notices
 * (the hosted backend sleeps when idle and its first answer can take most of a minute).
 */
export function useIsSlow(active: boolean, afterMs: number): boolean {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(active), active ? afterMs : 0);
    return () => window.clearTimeout(timer);
  }, [active, afterMs]);

  return active && slow;
}

/**
 * Calls `callback` every `ms` while `enabled`. The latest callback always runs, so
 * passing a new function doesn't restart the timer.
 */
export function useInterval(callback: () => void, ms: number, enabled = true) {
  const latest = useRef(callback);
  useEffect(() => {
    latest.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return;
    const timer = window.setInterval(() => latest.current(), ms);
    return () => window.clearInterval(timer);
  }, [ms, enabled]);
}

/**
 * The current time, read right after mount and then every `intervalMs`. Null on the
 * first render: the clock is never read while rendering (cacheComponents).
 */
export function useNow(intervalMs: number): Date | null {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const first = window.setTimeout(() => setNow(new Date()), 0);
    return () => window.clearTimeout(first);
  }, []);
  useInterval(() => setNow(new Date()), intervalMs);

  return now;
}

/** Today in India ("YYYY-MM-DD"), the date the backend works in; null until mounted. */
export function useToday(): string | null {
  const now = useNow(TODAY_CHECK_MS);
  return now ? todayInIndia(now) : null;
}
