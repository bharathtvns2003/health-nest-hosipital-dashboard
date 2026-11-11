// A doctor's working hours (doctor contract §4): the API shapes, and pure functions that turn
// them into the weekly editor and date-change list and back. Shared by the doctor's Schedule
// page and the front desk's Doctor hours page.
import { HOURS_CONFIG, WEEK_ORDER, type OVERRIDE_TYPES } from "@/config/hours.config";
import { formatDayMonthYear, toApiTime, toHourMinute } from "@/utils/date.utils";
import { fillTemplate } from "@/utils/string.utils";

export type OverrideType = (typeof OVERRIDE_TYPES)[number];

/** One block of the weekly pattern (GET/PUT …/availability). */
export type AvailabilitySlot = {
  availabilityId?: string;
  dayOfWeek: number;
  isWorkingDay: boolean;
  startTime: string;
  endTime: string;
};

/** A one-off change to one date. */
export type Override = {
  overrideId: string;
  overrideDate: string;
  overrideType: OverrideType;
  startTime: string | null;
  endTime: string | null;
  reason: string | null;
  notified: boolean;
};

export type OverrideRequest = {
  overrideDate: string;
  overrideType: OverrideType;
  startTime?: string;
  endTime?: string;
  reason?: string;
};

/** A shift as the weekly editor holds it: "HH:mm" times. */
export type Shift = { start: string; end: string };
export type WeekDraft = Record<number, Shift[]>;
export type WeekRow = { dayOfWeek: number; name: string; shifts: Shift[]; isWorking: boolean; error: string | null };
export type OverrideRow = { overrideId: string; label: string; reason: string | null };
export type OverrideDraft = { overrideDate: string; overrideType: OverrideType; start: string; end: string; reason: string };

const { week: weekLabels, overrides: overrideLabels, locale, defaultShift, nextShiftEnd } = HOURS_CONFIG;

/** The stored week as editable shifts per weekday; a day off has none. */
export function toWeekDraft(availability: AvailabilitySlot[]): WeekDraft {
  const draft: WeekDraft = Object.fromEntries(WEEK_ORDER.map((d) => [d, [] as Shift[]]));
  for (const slot of availability) {
    if (slot.isWorkingDay) draft[slot.dayOfWeek].push({ start: toHourMinute(slot.startTime), end: toHourMinute(slot.endTime) });
  }
  return draft;
}

/** Why a day's shifts would be refused (availability rules), or null. */
export function shiftError(shifts: Shift[]): string | null {
  if (shifts.some((s) => !s.start || !s.end || s.start >= s.end)) return weekLabels.invalidRange;
  const sorted = [...shifts].sort((a, b) => a.start.localeCompare(b.start));
  return sorted.some((s, i) => i > 0 && s.start < sorted[i - 1].end) ? weekLabels.overlapping : null;
}

export function toWeekRows(draft: WeekDraft): WeekRow[] {
  return WEEK_ORDER.map((dayOfWeek) => {
    const shifts = draft[dayOfWeek] ?? [];
    return { dayOfWeek, name: HOURS_CONFIG.weekdays[dayOfWeek], shifts, isWorking: shifts.length > 0, error: shiftError(shifts) };
  });
}

/* Edits to one day of the draft (the weekly editor's buttons). */

/** Working -> day off (no shifts), or day off -> one default shift. */
export const withDayToggled = (draft: WeekDraft, dayOfWeek: number, isWorking: boolean): WeekDraft => ({
  ...draft,
  [dayOfWeek]: isWorking ? [] : [{ ...defaultShift }],
});

export const withShift = (draft: WeekDraft, dayOfWeek: number, index: number, shift: Shift): WeekDraft => ({
  ...draft,
  [dayOfWeek]: (draft[dayOfWeek] ?? []).map((s, i) => (i === index ? shift : s)),
});

/** A new shift starting where the day's last one ends. */
export function withAddedShift(draft: WeekDraft, dayOfWeek: number): WeekDraft {
  const shifts = draft[dayOfWeek] ?? [];
  return { ...draft, [dayOfWeek]: [...shifts, { start: shifts.at(-1)?.end ?? defaultShift.start, end: nextShiftEnd }] };
}

export const withoutShift = (draft: WeekDraft, dayOfWeek: number, index: number): WeekDraft => ({
  ...draft,
  [dayOfWeek]: (draft[dayOfWeek] ?? []).filter((_, i) => i !== index),
});

/** PUT body: every day appears; a day off is its only entry. */
export function toAvailabilityBody(draft: WeekDraft): AvailabilitySlot[] {
  return WEEK_ORDER.flatMap<AvailabilitySlot>((dayOfWeek) => {
    const shifts = draft[dayOfWeek] ?? [];
    return shifts.length
      ? shifts.map((s) => ({ dayOfWeek, isWorkingDay: true, startTime: toApiTime(s.start), endTime: toApiTime(s.end) }))
      : [{ dayOfWeek, isWorkingDay: false, startTime: toApiTime("00:00"), endTime: toApiTime("00:00") }];
  });
}

export function toOverrideRows(overrides: Override[]): OverrideRow[] {
  return overrides.map((o) => {
    const date = formatDayMonthYear(o.overrideDate, locale);
    const type = HOURS_CONFIG.overrideTypeShort[o.overrideType];
    return {
      overrideId: o.overrideId,
      label:
        o.startTime && o.endTime
          ? fillTemplate(overrideLabels.rowTimed, { date, type, start: toHourMinute(o.startTime), end: toHourMinute(o.endTime) })
          : fillTemplate(overrideLabels.row, { date, type }),
      reason: o.reason,
    };
  });
}

export function toOverrideRequest(draft: OverrideDraft): OverrideRequest {
  const timed = draft.overrideType !== "DAY_OFF";
  return {
    overrideDate: draft.overrideDate,
    overrideType: draft.overrideType,
    ...(timed ? { startTime: toApiTime(draft.start), endTime: toApiTime(draft.end) } : {}),
    ...(draft.reason.trim() ? { reason: draft.reason.trim() } : {}),
  };
}

/** The date-change form when it opens. */
export function emptyOverrideDraft(date: string): OverrideDraft {
  return { overrideDate: date, overrideType: "DAY_OFF", start: defaultShift.start, end: defaultShift.end, reason: "" };
}
