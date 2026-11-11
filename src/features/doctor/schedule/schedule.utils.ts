import { SCHEDULE_CONFIG } from "@/config/doctor/schedule.config";
import { parseISODate, toHourMinute } from "@/utils/date.utils";
import { fillTemplate } from "@/utils/string.utils";
import type {
  BlockRequest,
  BlockedRange,
  DaySchedule,
  ScheduleChange,
  SlotView,
} from "./schedule.types";

const { day: dayLabels, statusLabels, locale } = SCHEDULE_CONFIG;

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
