// Labels every front desk feature shows the same way: days, times, ages and token numbers.
import { FRONTDESK_COMMON } from "@/config/frontdesk/common.config";
import type { GENDERS } from "@/constants/enums";
import { addDaysISO, formatISODate, formatTimeOfDay } from "@/utils/date.utils";
import { fillTemplate } from "@/utils/string.utils";

const { labels, locale, shortDate } = FRONTDESK_COMMON;

/** "Today", "Tomorrow" or "Wed, 11 Nov". */
export function toDayLabel(date: string, today: string): string {
  if (date === today) return labels.today;
  if (date === addDaysISO(today, 1)) return labels.tomorrow;
  return formatISODate(date, locale, shortDate);
}

export const toTimeLabel = (time: string) => formatTimeOfDay(time, locale);

/** "Today, 09:00 am" */
export function toDateTimeLabel(date: string, time: string, today: string): string {
  return fillTemplate(labels.dateAtTime, { date: toDayLabel(date, today), time: toTimeLabel(time) });
}

/** "40y", or null when the age isn't known. */
export const toAgeLabel = (age: number | null) => (age === null ? null : fillTemplate(labels.age, { age }));

export const toGenderLabel = (gender: (typeof GENDERS)[number] | null) => (gender ? FRONTDESK_COMMON.genders[gender] : null);

/** The parts that are known, joined with " · "; "—" when none is. */
export const joinParts = (parts: (string | null)[]) => parts.filter(Boolean).join(labels.metaSeparator) || labels.noValue;

/** "#4", or "App" for an app booking (no token). */
export const toTokenLabel = (token: number | null) => (token === null ? labels.noToken : fillTemplate(labels.token, { token }));
