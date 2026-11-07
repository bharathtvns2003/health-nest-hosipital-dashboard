import type { DaySchedule, ScheduleSlot } from "@/features/doctor/schedule/schedule.types";
import { parseISODate } from "@/utils/date.utils";
import { db } from "./db";

const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}:00`;

/** Working windows for a date: weekly hours, replaced or extended by that date's overrides (contract §4). */
function windowsFor(staffId: string, date: string): { start: string; end: string }[] {
  const overrides = (db().overrides[staffId] ?? []).filter((o) => o.overrideDate === date);
  if (overrides.some((o) => o.overrideType === "DAY_OFF")) return [];
  const timed = (type: string) =>
    overrides.filter((o) => o.overrideType === type && o.startTime && o.endTime).map((o) => ({ start: o.startTime ?? "", end: o.endTime ?? "" }));
  const modified = timed("MODIFIED_HOURS");
  const weekday = parseISODate(date).getDay();
  const usual = (db().availability[staffId] ?? [])
    .filter((a) => a.dayOfWeek === weekday && a.isWorkingDay)
    .map((a) => ({ start: a.startTime, end: a.endTime }));
  return [...(modified.length ? modified : usual), ...timed("EXTRA_HOURS")].sort((a, b) => a.start.localeCompare(b.start));
}

/** GET /api/doctor/schedule?date= built the way the backend builds it (contract §11). */
export function buildDay(staffId: string, date: string): DaySchedule {
  const data = db();
  const length = data.profiles[staffId]?.slotDurationMinutes ?? 30;
  const bookings = [
    ...(date === data.today
      ? data.queue
          .filter((q) => q.status !== "CANCELLED" && q.status !== "NO_SHOW")
          .map((q) => ({ time: q.scheduledTime, appointmentId: q.appointmentId, patientName: q.patientName }))
      : []),
    ...data.futureBookings.filter((b) => b.date === date),
  ];
  const blocks = data.blocks.filter((b) => b.date === date);
  const slots: ScheduleSlot[] = [];
  for (const window of windowsFor(staffId, date)) {
    for (let m = toMinutes(window.start); m + length <= toMinutes(window.end); m += length) {
      const startTime = toTime(m);
      const booking = bookings.find((b) => b.time === startTime);
      const block = blocks.find((b) => startTime >= b.startTime && startTime < b.endTime);
      slots.push({
        startTime,
        endTime: toTime(m + length),
        status: booking ? "BOOKED" : block ? "BLOCKED" : "AVAILABLE",
        appointmentId: booking?.appointmentId ?? null,
        patientName: booking?.patientName ?? null,
        blockId: block?.blockId ?? null,
      });
    }
  }
  const count = (status: ScheduleSlot["status"]) => slots.filter((s) => s.status === status).length;
  return {
    date,
    slotDurationMinutes: length,
    slots,
    summary: { available: count("AVAILABLE"), booked: count("BOOKED"), blocked: count("BLOCKED"), total: slots.length },
  };
}
