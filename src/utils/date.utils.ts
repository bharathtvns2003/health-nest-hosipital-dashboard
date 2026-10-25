/** Parses "YYYY-MM-DD" as a local date (new Date("YYYY-MM-DD") would be UTC). */
export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** Local date -> "YYYY-MM-DD". */
export function toISODate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** Monday of the week containing `date`. */
export function startOfWeek(date: Date): Date {
  const offset = (date.getDay() + 6) % 7;
  const monday = addDays(date, -offset);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

/** formatISODate("2026-10-20", "en-GB", { weekday: "short" }) -> "Tue" */
export function formatISODate(
  iso: string,
  locale: string,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat(locale, options).format(parseISODate(iso));
}

/** 252 -> "04:12" (minutes:seconds; minutes keep counting past 59). */
export function formatClock(totalSeconds: number): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(totalSeconds / 60))}:${pad(totalSeconds % 60)}`;
}

export function isToday(iso: string, now = new Date()): boolean {
  return iso === toISODate(now);
}

/** Whole seconds from `startedAt` to `until` (epoch ms); 0 before the start. */
export function elapsedSeconds(startedAt: number | null, until: number): number {
  return startedAt === null ? 0 : Math.max(0, Math.floor((until - startedAt) / 1000));
}
