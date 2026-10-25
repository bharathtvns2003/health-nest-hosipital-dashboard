import { useEffect, useState } from "react";
import { elapsedSeconds } from "@/utils/date.utils";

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

  useEffect(() => {
    if (startedAt === null || stoppedAt !== null) return;
    const timer = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(timer);
  }, [startedAt, stoppedAt, intervalMs]);

  return elapsedSeconds(startedAt, stoppedAt ?? now ?? startedAt ?? 0);
}
