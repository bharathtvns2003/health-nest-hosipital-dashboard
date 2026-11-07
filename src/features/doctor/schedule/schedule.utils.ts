import { SCHEDULE_CONFIG, WEEK_ORDER } from "@/config/doctor/schedule.config";
import { formatDayMonthYear, parseISODate, toApiTime, toHourMinute } from "@/utils/date.utils";
import { fillTemplate } from "@/utils/string.utils";
import type {
  AvailabilitySlot,
  BlockRequest,
  BlockedRange,
  DaySchedule,
  Override,
  OverrideDraft,
  OverrideRequest,
  OverrideRow,
  ScheduleChange,
  Shift,
  SlotView,
  WeekDraft,
  WeekRow,
} from "./schedule.types";

const { day: dayLabels, week: weekLabels, overrides: overrideLabels, statusLabels, locale } = SCHEDULE_CONFIG;

export function toDayTitle(date: string): string {
  return new Intl.DateTimeFormat(locale, SCHEDULE_CONFIG.dayTitleFormat).format(parseISODate(date));
}

/**
 * Booked slots on today's grid open that visit's summary; open slots can be selected to block.
 * `now` ("HH:mm", IST) is set only for today: slots that have already started can't be blocked.
 */
export function toSlotViews(day: DaySchedule | null, selected: number[], isPast: boolean, now: string | null): SlotView[] {
  const isToday = now !== null;
  return (day?.slots ?? []).map((slot, i) => {
    const isSelected = selected.includes(i);
    const isElapsed = isPast || (isToday && toHourMinute(slot.startTime) < now);
    return {
      ...slot,
      key: slot.startTime,
      time: toHourMinute(slot.startTime),
      label: isSelected
        ? dayLabels.selected
        : isElapsed && slot.status === "AVAILABLE"
          ? dayLabels.elapsed
          : slot.status === "BOOKED"
          ? (slot.patientName ?? statusLabels.BOOKED)
          : statusLabels[slot.status],
      isSelected,
      isElapsed,
      isClickable:
        !isPast &&
        ((slot.status === "AVAILABLE" && !isElapsed) || (slot.status === "BOOKED" && isToday && !!slot.appointmentId)),
    };
  });
}

/**
 * A block is one range, so the selection stays contiguous: clicking a selected
 * slot trims the selection there; a slot that would leave a gap starts over.
 */
export function toggleSelection(selected: number[], index: number): number[] {
  if (selected.includes(index)) return selected.filter((i) => i < index);
  const next = [...selected, index].sort((a, b) => a - b);
  const contiguous = next.every((value, i) => i === 0 || value === next[i - 1] + 1);
  return contiguous ? next : [index];
}

export function toBlockRequest(day: DaySchedule, selected: number[], reason: string): BlockRequest | null {
  if (!selected.length) return null;
  const first = day.slots[selected[0]];
  const last = day.slots[selected[selected.length - 1]];
  return {
    date: day.date,
    startTime: first.startTime,
    endTime: last.endTime,
    ...(reason.trim() ? { reason: reason.trim() } : {}),
  };
}

export function toBlockRangeLabel(day: DaySchedule | null, selected: number[]): string | null {
  if (!day || !selected.length) return null;
  return fillTemplate(dayLabels.blockRange, {
    start: toHourMinute(day.slots[selected[0]].startTime),
    end: toHourMinute(day.slots[selected[selected.length - 1]].endTime),
    count: selected.length,
  });
}

/** Blocked time on the day as ranges: blocks that touch (11:00–12:00 + 12:00–13:00) read as one. */
export function toBlockedRanges(day: DaySchedule | null): BlockedRange[] {
  const ranges: { blockIds: string[]; start: string; end: string }[] = [];
  for (const slot of day?.slots ?? []) {
    if (!slot.blockId) continue;
    const last = ranges.at(-1);
    if (last && last.end === slot.startTime) {
      last.end = slot.endTime;
      if (!last.blockIds.includes(slot.blockId)) last.blockIds.push(slot.blockId);
    } else {
      ranges.push({ blockIds: [slot.blockId], start: slot.startTime, end: slot.endTime });
    }
  }
  return ranges.map((r) => ({
    key: r.blockIds.join(),
    blockIds: r.blockIds,
    label: fillTemplate(dayLabels.blockedRange, { start: toHourMinute(r.start), end: toHourMinute(r.end) }),
  }));
}

/** The stored week as editable shifts per weekday; a day off has none. */
export function toWeekDraft(availability: AvailabilitySlot[]): WeekDraft {
  const draft: WeekDraft = Object.fromEntries(WEEK_ORDER.map((d) => [d, [] as Shift[]]));
  for (const slot of availability) {
    if (slot.isWorkingDay) draft[slot.dayOfWeek].push({ start: toHourMinute(slot.startTime), end: toHourMinute(slot.endTime) });
  }
  return draft;
}

/** Why a day's shifts would be refused (contract §4 availability rules), or null. */
export function shiftError(shifts: Shift[]): string | null {
  if (shifts.some((s) => !s.start || !s.end || s.start >= s.end)) return weekLabels.invalidRange;
  const sorted = [...shifts].sort((a, b) => a.start.localeCompare(b.start));
  return sorted.some((s, i) => i > 0 && s.start < sorted[i - 1].end) ? weekLabels.overlapping : null;
}

export function toWeekRows(draft: WeekDraft): WeekRow[] {
  return WEEK_ORDER.map((dayOfWeek) => {
    const shifts = draft[dayOfWeek] ?? [];
    return {
      dayOfWeek,
      name: SCHEDULE_CONFIG.weekdays[dayOfWeek],
      shifts,
      isWorking: shifts.length > 0,
      error: shiftError(shifts),
    };
  });
}

/** PUT body: every day appears; a day off is its only entry (contract §4). */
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
    const type = SCHEDULE_CONFIG.overrideTypeShort[o.overrideType];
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

export function toastFor(change: ScheduleChange | null): string {
  const { toasts } = SCHEDULE_CONFIG;
  switch (change) {
    case "block":
      return toasts.blocked;
    case "unblock":
      return toasts.unblocked;
    case "week":
      return toasts.weekSaved;
    case "overrideSaved":
      return toasts.overrideSaved;
    case "overrideDeleted":
      return toasts.overrideDeleted;
    default:
      return "";
  }
}
