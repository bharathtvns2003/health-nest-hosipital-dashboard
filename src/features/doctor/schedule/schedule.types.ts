import type { SCHEDULE_TABS, SLOT_STATUSES } from "@/config/doctor/schedule.config";
import type { AvailabilitySlot, Override } from "@/utils/hours.utils";
import type { AsyncState, AsyncStatus } from "@/utils/store.utils";

export type SlotStatus = (typeof SLOT_STATUSES)[number];
export type ScheduleTab = (typeof SCHEDULE_TABS)[number];

export type ScheduleSlot = {
  startTime: string;
  endTime: string;
  status: SlotStatus;
  appointmentId: string | null;
  patientName: string | null;
  /** Set on every slot a block covers; what DELETE .../blocks/{blockId} needs. */
  blockId: string | null;
};

/** GET /api/doctor/schedule?date= (contract §11). A non-working day has no slots. */
export type DaySchedule = {
  date: string;
  slotDurationMinutes: number;
  slots: ScheduleSlot[];
  summary: { available: number; booked: number; blocked: number; total: number };
};

/** POST /api/doctor/schedule/blocks: blocks every slot starting in [startTime, endTime). */
export type BlockRequest = { date: string; startTime: string; endTime: string; reason?: string };
export type Block = { blockId: string; date: string; startTime: string; endTime: string; reason: string | null };

/** Which write the doctor made last; drives the success toast and the refetch. */
export type ScheduleChange = "block" | "unblock" | "week" | "overrideSaved" | "overrideDeleted";

export type ScheduleState = {
  date: string | null;
  day: AsyncState<DaySchedule | null>;
  availability: AsyncState<AvailabilitySlot[]>;
  overrides: AsyncState<Override[]>;
  save: { change: ScheduleChange | null; status: AsyncStatus; error: string | null };
};

/* ---- View types ---- */

export type SlotView = ScheduleSlot & {
  key: string;
  time: string;
  label: string;
  isSelected: boolean;
  isClickable: boolean;
  /** Already started (or on a past day): shown greyed and can't be blocked. */
  isElapsed: boolean;
};
/** Back-to-back blocks show as one range; unblocking it removes every block inside. */
export type BlockedRange = { key: string; blockIds: string[]; label: string };
