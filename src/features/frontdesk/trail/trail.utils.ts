import { TRAIL_CONFIG } from "@/config/frontdesk/trail.config";
import { formatDayMonthYear, formatInIndia, parseISODate } from "@/utils/date.utils";
import { fillTemplate } from "@/utils/string.utils";
import type { TrailEntry, TrailRow } from "./trail.types";

const { kinds, details, consentTypes, locale, timeFormat, labels } = TRAIL_CONFIG;

const consentLabel = (type: string | null) =>
  (type && type in consentTypes ? consentTypes[type as keyof typeof consentTypes] : type) ?? "";

export function toTrailRow(entry: TrailEntry): TrailRow {
  const detail =
    entry.kind === "TICKED_CONSENT"
      ? fillTemplate(details.consent, { type: consentLabel(entry.consentType), reason: entry.reason ?? "" })
      : fillTemplate(details.token, {
          token: entry.token ?? "",
          date: entry.visitDate ? formatDayMonthYear(entry.visitDate, locale) : "",
        });
  return {
    auditId: entry.auditId,
    at: formatInIndia(new Date(entry.at), locale, timeFormat),
    kindLabel: kinds[entry.kind].label,
    kindTone: kinds[entry.kind].tone,
    staff: entry.staff.fullName,
    patient: entry.patient.fullName,
    detail,
  };
}

/** Days from `from` to `to`, both included. */
export function rangeDays(from: string, to: string): number {
  return Math.round((parseISODate(to).getTime() - parseISODate(from).getTime()) / 86_400_000) + 1;
}

export function isValidRange(from: string, to: string): boolean {
  const days = rangeDays(from, to);
  return from !== "" && to !== "" && days >= 1 && days <= TRAIL_CONFIG.maxDays;
}

export function toCountLabel(count: number): string {
  return count === 1 ? labels.countOne : fillTemplate(labels.count, { count });
}
