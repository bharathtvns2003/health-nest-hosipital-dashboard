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

function addDays(date: Date, days: number): Date {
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

/** Whole seconds from `startedAt` to `until` (epoch ms); 0 before the start. */
export function elapsedSeconds(startedAt: number | null, until: number): number {
  return startedAt === null ? 0 : Math.max(0, Math.floor((until - startedAt) / 1000));
}

/** "09:30:00" -> "09:30" (API times of day carry seconds). */
export function toHourMinute(time: string): string {
  return time.slice(0, 5);
}

/** "09:30" -> "09:30:00", the form the API expects. */
export function toApiTime(time: string): string {
  return time.length === 5 ? `${time}:00` : time;
}

/** An API instant (UTC) as a local time of day, e.g. "10:02". */
export function formatInstantTime(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(iso));
}

/** An API instant (UTC) or "YYYY-MM-DD" date, e.g. "03 Oct 2026". */
export function formatDayMonthYear(value: string, locale: string): string {
  const date = value.length === 10 ? parseISODate(value) : new Date(value);
  return new Intl.DateTimeFormat(locale, { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

/** Today as "YYYY-MM-DD" in IST, which is how the backend resolves "today" (contract §1). */
export function todayInIndia(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);
}

/** Hour of day (0-23) in IST. */
export function hourInIndia(now: Date): number {
  return Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(now),
  );
}

/** Time of day in IST as "HH:mm". */
export function timeInIndia(now: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  }).format(now);
}

/** "YYYY-MM-DD" plus `days`, as "YYYY-MM-DD". */
export function addDaysISO(iso: string, days: number): string {
  return toISODate(addDays(parseISODate(iso), days));
}

/** Whole years from `dateOfBirth` ("YYYY-MM-DD") to `today` ("YYYY-MM-DD"); null when unknown. */
export function ageOn(dateOfBirth: string | null, today: string): number | null {
  if (!dateOfBirth) return null;
  const [by, bm, bd] = dateOfBirth.split("-").map(Number);
  const [ty, tm, td] = today.split("-").map(Number);
  return ty - by - (tm < bm || (tm === bm && td < bd) ? 1 : 0);
}

/** An API time of day ("14:30:00") formatted for display, e.g. "02:30 pm". */
export function formatTimeOfDay(
  time: string,
  locale: string,
  options: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit", hour12: true },
): string {
  const [hours, minutes] = time.split(":").map(Number);
  return new Intl.DateTimeFormat(locale, options).format(new Date(2000, 0, 1, hours, minutes));
}

/** An instant formatted in IST, e.g. "Sun, 08 Nov, 10:30 am" for a header clock. */
export function formatInIndia(date: Date, locale: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: "Asia/Kolkata" }).format(date);
}
