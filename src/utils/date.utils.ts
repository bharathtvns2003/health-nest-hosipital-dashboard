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
